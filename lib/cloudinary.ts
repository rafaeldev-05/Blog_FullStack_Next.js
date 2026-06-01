import "server-only";

import { createHash, randomUUID } from "node:crypto";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

type CloudinaryUploadResponse = {
  public_id?: string;
  secure_url?: string;
  error?: {
    message?: string;
  };
};

type CloudinaryDestroyResponse = {
  result?: string;
  error?: {
    message?: string;
  };
};

function readEnv(name: string) {
  return process.env[name]?.trim() || "";
}

function getCloudinaryUrlConfig() {
  const cloudinaryUrl = readEnv("CLOUDINARY_URL");

  if (!cloudinaryUrl) {
    return null;
  }

  try {
    const parsedUrl = new URL(cloudinaryUrl);

    if (parsedUrl.protocol !== "cloudinary:") {
      return null;
    }

    const cloudName = parsedUrl.hostname;
    const apiKey = decodeURIComponent(parsedUrl.username);
    const apiSecret = decodeURIComponent(parsedUrl.password);

    if (!cloudName || !apiKey || !apiSecret || apiSecret.includes("*")) {
      return null;
    }

    return {
      cloudName,
      apiKey,
      apiSecret,
    };
  } catch {
    return null;
  }
}

function getCloudinaryConfig(): CloudinaryConfig {
  const urlConfig = getCloudinaryUrlConfig();
  const cloudName = urlConfig?.cloudName || readEnv("CLOUDINARY_CLOUD_NAME");
  const apiKey = urlConfig?.apiKey || readEnv("CLOUDINARY_API_KEY");
  const apiSecret = urlConfig?.apiSecret || readEnv("CLOUDINARY_API_SECRET");

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials are not configured.");
  }

  if (apiSecret.includes("*")) {
    throw new Error("CLOUDINARY_API_SECRET must be the real secret, not the masked value.");
  }

  return {
    cloudName,
    apiKey,
    apiSecret,
  };
}

function getCloudinaryFolder() {
  return readEnv("CLOUDINARY_FOLDER") || "cbs-posts";
}

function signParams(params: Record<string, string>, apiSecret: string) {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1")
    .update(`${payload}${apiSecret}`)
    .digest("hex");
}

function getDataUri(file: File, buffer: Buffer) {
  return `data:${file.type};base64,${buffer.toString("base64")}`;
}

function assertImage(file: File) {
  if (!file.size) {
    return false;
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Envie um arquivo de imagem valido.");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("A imagem deve ter no maximo 5 MB.");
  }

  return true;
}

async function parseCloudinaryResponse<T>(response: Response) {
  const result = (await response.json()) as T;

  if (!response.ok) {
    const message =
      typeof result === "object" &&
      result &&
      "error" in result &&
      typeof result.error === "object" &&
      result.error &&
      "message" in result.error
        ? String(result.error.message)
        : "Cloudinary request failed.";

    throw new Error(message);
  }

  return result;
}

function getPublicIdFromUrl(url?: string | null) {
  if (!url) {
    return null;
  }

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname !== "res.cloudinary.com") {
      return null;
    }

    const parts = parsedUrl.pathname.split("/").filter(Boolean);
    const uploadIndex = parts.indexOf("upload");

    if (uploadIndex === -1) {
      return null;
    }

    const publicIdParts = parts.slice(uploadIndex + 1);

    if (publicIdParts[0]?.match(/^v\d+$/)) {
      publicIdParts.shift();
    }

    const fileName = publicIdParts.pop();

    if (!fileName) {
      return null;
    }

    publicIdParts.push(fileName.replace(/\.[^/.]+$/, ""));

    return publicIdParts.join("/");
  } catch {
    return null;
  }
}

export async function uploadPostImage(file: File) {
  if (!assertImage(file)) {
    return null;
  }

  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const publicId = randomUUID();
  const timestamp = Math.round(Date.now() / 1000).toString();
  const uploadParams = {
    folder: getCloudinaryFolder(),
    public_id: publicId,
    timestamp,
  };
  const formData = new FormData();
  const buffer = Buffer.from(await file.arrayBuffer());

  formData.append("file", getDataUri(file, buffer));
  formData.append("api_key", apiKey);
  formData.append("folder", uploadParams.folder);
  formData.append("public_id", uploadParams.public_id);
  formData.append("timestamp", uploadParams.timestamp);
  formData.append("signature", signParams(uploadParams, apiSecret));

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });
  const result = await parseCloudinaryResponse<CloudinaryUploadResponse>(response);

  if (!result.secure_url || !result.public_id) {
    throw new Error("Cloudinary did not return an image URL.");
  }

  return {
    url: result.secure_url,
  };
}

export async function deletePostImage(url?: string | null) {
  const publicId = getPublicIdFromUrl(url);

  if (!publicId) {
    return;
  }

  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.round(Date.now() / 1000).toString();
  const destroyParams = {
    invalidate: "true",
    public_id: publicId,
    timestamp,
  };
  const formData = new FormData();

  formData.append("api_key", apiKey);
  formData.append("invalidate", destroyParams.invalidate);
  formData.append("public_id", destroyParams.public_id);
  formData.append("timestamp", destroyParams.timestamp);
  formData.append("signature", signParams(destroyParams, apiSecret));

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
    method: "POST",
    body: formData,
  });
  const result = await parseCloudinaryResponse<CloudinaryDestroyResponse>(response);

  if (result.error?.message) {
    throw new Error(result.error.message);
  }
}
