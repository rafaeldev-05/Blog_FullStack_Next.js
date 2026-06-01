import Link from "next/link";
import { createPost, updatePost } from "./actions";
import { ImageUploadField } from "./image-upload-field";

type PostFormData = {
  id?: number;
  title?: string;
  slug?: string;
  excerpt?: string | null;
  content?: string;
  imageUrl?: string | null;
  published?: boolean;
};

type PostFormProps = {
  post?: PostFormData;
};

export function PostForm({ post }: PostFormProps) {
  const isEditing = Boolean(post?.id);

  return (
    <form
      action={isEditing ? updatePost : createPost}
      className="grid gap-5 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"
    >
      {post?.id ? <input type="hidden" name="id" value={post.id} /> : null}

      <label className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Titulo</span>
        <input
          name="title"
          defaultValue={post?.title}
          required
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none transition focus:border-zinc-900"
          placeholder="Ex: Como criar um site que vende"
        />
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Slug</span>
        <input
          name="slug"
          defaultValue={post?.slug}
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none transition focus:border-zinc-900"
          placeholder="gerado automaticamente se ficar vazio"
        />
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Resumo</span>
        <textarea
          name="excerpt"
          defaultValue={post?.excerpt ?? ""}
          rows={3}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none transition focus:border-zinc-900"
          placeholder="Uma previa curta para aparecer na pagina principal"
        />
      </label>

      <div className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Imagem destacada</span>
        <ImageUploadField currentImageUrl={post?.imageUrl} />
        <p className="text-sm text-zinc-500">
          Envie JPG, PNG, WebP ou GIF. Tamanho maximo: 5 MB.
        </p>
      </div>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Conteudo</span>
        <textarea
          name="content"
          defaultValue={post?.content}
          required
          rows={14}
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm leading-6 outline-none transition focus:border-zinc-900"
          placeholder="Escreva o post aqui..."
        />
      </label>

      <label className="flex items-center gap-3 rounded-md border border-zinc-200 px-3 py-3 text-sm text-zinc-700">
        <input
          type="checkbox"
          name="published"
          defaultChecked={post?.published ?? false}
          className="size-4"
        />
        Publicar post
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="h-11 rounded-md bg-zinc-950 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          {isEditing ? "Salvar alteracoes" : "Criar post"}
        </button>
        <Link
          href="/admin"
          className="flex h-11 items-center justify-center rounded-md border border-zinc-300 px-5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
