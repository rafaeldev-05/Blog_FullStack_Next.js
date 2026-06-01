"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdminAuthenticated, assertSameOriginRequest } from "@/lib/admin-auth";
import { deletePostImage, uploadPostImage } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

const TITLE_MAX_LENGTH = 191;
const SLUG_MAX_LENGTH = 180;
const EXCERPT_MAX_LENGTH = 255;
const CONTENT_MAX_LENGTH = 20_000;

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readImage(formData: FormData) {
  const image = formData.get("image");
  return image instanceof File && image.size > 0 ? image : null;
}

async function assertAdminAuthorized() {
  await assertSameOriginRequest();
  await assertAdminAuthenticated();
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

function readPositiveInteger(formData: FormData, key: string) {
  const id = Number(readString(formData, key));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function assertMaxLength(value: string, maxLength: number, fieldName: string) {
  if (value.length > maxLength) {
    throw new Error(`${fieldName} deve ter no maximo ${maxLength} caracteres.`);
  }
}

function validatePostInput(title: string, excerpt: string, content: string, slug: string) {
  if (!title || !content) {
    throw new Error("Titulo e conteudo sao obrigatorios.");
  }

  assertMaxLength(title, TITLE_MAX_LENGTH, "Titulo");
  assertMaxLength(excerpt, EXCERPT_MAX_LENGTH, "Resumo");
  assertMaxLength(content, CONTENT_MAX_LENGTH, "Conteudo");
  assertMaxLength(slug, SLUG_MAX_LENGTH, "Slug");
}

async function uniqueSlug(baseSlug: string, postId?: number) {
  const base = baseSlug || "post";
  let slug = base;
  let suffix = 2;

  while (
    await prisma.post.findFirst({
      where: {
        slug,
        ...(postId ? { NOT: { id: postId } } : {}),
      },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function revalidateBlogPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

export async function createPost(formData: FormData) {
  await assertAdminAuthorized();

  const title = readString(formData, "title");
  const excerpt = readString(formData, "excerpt");
  const content = readString(formData, "content");
  const slugInput = readString(formData, "slug");
  const published = formData.get("published") === "on";
  const image = readImage(formData);
  const slug = await uniqueSlug(slugify(slugInput || title));

  validatePostInput(title, excerpt, content, slug);

  const uploadedImage = image ? await uploadPostImage(image) : null;

  const post = await prisma.post.create({
    data: {
      title,
      slug,
      excerpt: excerpt || null,
      content,
      imageUrl: uploadedImage?.url,
      imagePath: null,
      published,
    },
  });

  revalidateBlogPaths(post.slug);
  redirect("/admin");
}

export async function updatePost(formData: FormData) {
  await assertAdminAuthorized();

  const id = readPositiveInteger(formData, "id");
  const title = readString(formData, "title");
  const excerpt = readString(formData, "excerpt");
  const content = readString(formData, "content");
  const slugInput = readString(formData, "slug");
  const published = formData.get("published") === "on";
  const removeImage = formData.get("removeImage") === "on";
  const image = readImage(formData);

  if (!id) {
    throw new Error("Post invalido.");
  }

  const slug = await uniqueSlug(slugify(slugInput || title), id);

  validatePostInput(title, excerpt, content, slug);

  const currentPost = await prisma.post.findUnique({
    where: { id },
    select: { imageUrl: true, slug: true },
  });

  if (!currentPost) {
    throw new Error("Post nao encontrado.");
  }

  const uploadedImage = image ? await uploadPostImage(image) : null;

  if (uploadedImage || removeImage) {
    await deletePostImage(currentPost.imageUrl);
  }

  await prisma.post.update({
    where: { id },
    data: {
      title,
      slug,
      excerpt: excerpt || null,
      content,
      ...(uploadedImage
        ? { imageUrl: uploadedImage.url, imagePath: null }
        : removeImage
          ? { imageUrl: null, imagePath: null }
          : {}),
      published,
    },
  });

  revalidateBlogPaths(currentPost.slug);
  revalidateBlogPaths(slug);
  redirect("/admin");
}

export async function deletePost(formData: FormData) {
  await assertAdminAuthorized();

  const id = readPositiveInteger(formData, "id");

  if (!id) {
    throw new Error("Post invalido.");
  }

  const post = await prisma.post.delete({
    where: { id },
    select: { imageUrl: true, slug: true },
  });

  await deletePostImage(post.imageUrl);
  revalidateBlogPaths(post.slug);
}

export async function togglePostPublished(formData: FormData) {
  await assertAdminAuthorized();

  const id = readPositiveInteger(formData, "id");

  if (!id) {
    throw new Error("Post invalido.");
  }

  const post = await prisma.post.findUnique({
    where: { id },
    select: { published: true, slug: true },
  });

  if (!post) {
    throw new Error("Post nao encontrado.");
  }

  await prisma.post.update({
    where: { id },
    data: { published: !post.published },
  });

  revalidateBlogPaths(post.slug);
}
