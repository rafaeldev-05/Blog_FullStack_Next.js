import Link from "next/link";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { logoutAdmin } from "./auth/actions";
import { deletePost, togglePostPublished } from "./posts/actions";

export default async function AdminPage() {
  await connection();
  const admin = await requireAdmin();

  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
  });
  const publishedCount = posts.filter((post) => post.published).length;
  const draftCount = posts.length - publishedCount;

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link href="/" className="text-sm font-semibold text-zinc-500 hover:underline">
              Ver site
            </Link>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">Admin do blog</h1>
            <p className="mt-2 text-sm text-zinc-500">
              Logado como {admin.name || admin.email}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <form action={logoutAdmin}>
              <button className="flex h-11 items-center justify-center rounded-md border border-zinc-300 px-5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50">
                Sair
              </button>
            </form>
            <Link
              href="/admin/posts/new"
              className="flex h-11 items-center justify-center rounded-md bg-zinc-950 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Novo post
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500">Total</p>
            <strong className="mt-2 block text-3xl">{posts.length}</strong>
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500">Publicados</p>
            <strong className="mt-2 block text-3xl">{publishedCount}</strong>
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500">Rascunhos</p>
            <strong className="mt-2 block text-3xl">{draftCount}</strong>
          </div>
        </div>

        {posts.length ? (
          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
            <div className="grid grid-cols-1 border-b border-zinc-200 bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-600 sm:grid-cols-[1fr_130px_280px]">
              <span>Post</span>
              <span>Status</span>
              <span>Acoes</span>
            </div>
            {posts.map((post) => (
              <div
                key={post.id}
                className="grid grid-cols-1 gap-4 border-b border-zinc-100 px-4 py-4 last:border-b-0 sm:grid-cols-[1fr_130px_280px] sm:items-center"
              >
                <div>
                  <h2 className="font-semibold">{post.title}</h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    /blog/{post.slug} - {post.createdAt.toLocaleDateString("pt-BR")}
                    {post.imageUrl ? " - com imagem" : ""}
                  </p>
                </div>
                <span className="text-sm font-medium text-zinc-700">
                  {post.published ? "Publicado" : "Rascunho"}
                </span>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-semibold transition hover:bg-zinc-50"
                  >
                    Editar
                  </Link>
                  <form action={togglePostPublished}>
                    <input type="hidden" name="id" value={post.id} />
                    <button className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-semibold transition hover:bg-zinc-50">
                      {post.published ? "Despublicar" : "Publicar"}
                    </button>
                  </form>
                  <form action={deletePost}>
                    <input type="hidden" name="id" value={post.id} />
                    <button className="rounded-md border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50">
                      Excluir
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center">
            <h2 className="text-xl font-semibold">Nenhum post criado.</h2>
            <p className="mt-2 text-zinc-600">
              Crie o primeiro post para alimentar a pagina principal.
            </p>
            <Link
              href="/admin/posts/new"
              className="mt-5 inline-flex h-11 items-center rounded-md bg-zinc-950 px-5 text-sm font-semibold text-white"
            >
              Criar primeiro post
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
