"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type ImageUploadFieldProps = {
  currentImageUrl?: string | null;
};

export function ImageUploadField({ currentImageUrl }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    if (!file) {
      setPreviewUrl(null);
      setFileName("");
      return;
    }

    setPreviewUrl(URL.createObjectURL(file));
    setFileName(file.name);
  }

  function clearSelectedImage() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(null);
    setFileName("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div className="grid gap-3">
      {currentImageUrl ? (
        <div className="grid gap-3 rounded-md border border-zinc-200 p-3">
          <Image
            src={currentImageUrl}
            alt=""
            width={800}
            height={450}
            className="h-44 w-full rounded-md object-cover"
          />
          <label className="flex items-center gap-3 text-sm text-zinc-700">
            <input type="checkbox" name="removeImage" className="size-4" />
            Remover imagem atual
          </label>
        </div>
      ) : null}

      {previewUrl ? (
        <div className="grid gap-3 rounded-md border border-zinc-200 bg-zinc-50 p-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-zinc-800">Previa da nova imagem</span>
            <button
              type="button"
              onClick={clearSelectedImage}
              className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100"
            >
              Remover selecao
            </button>
          </div>
          <Image
            src={previewUrl}
            alt=""
            width={800}
            height={450}
            unoptimized
            className="h-44 w-full rounded-md object-cover"
          />
          {fileName ? <p className="truncate text-xs text-zinc-500">{fileName}</p> : null}
        </div>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        name="image"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleImageChange}
        className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-zinc-950 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
      />
    </div>
  );
}
