import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  await connection();

  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-lg font-bold tracking-tight">
            CBS Blog
          </Link>
          <Link
            href="/admin"
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-semibold transition hover:bg-zinc-50"
          >
            Admin
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-5xl gap-8 px-5 py-14">
        <div className="max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">
            Blog
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Conteudos, novidades e bastidores do projeto.
          </h1>
        </div>

        {posts.length ? (
          <div className="grid gap-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-300"
              >
                {post.imageUrl ? (
                  <Link href={`/blog/${post.slug}`} className="mb-5 block overflow-hidden rounded-md">
                    <Image
                      src={post.imageUrl}
                      alt=""
                      width={1200}
                      height={630}
                      className="aspect-[16/7] w-full object-cover"
                    />
                  </Link>
                ) : null}
                <div className="mb-3 text-sm text-zinc-500">
                  {post.createdAt.toLocaleDateString("pt-BR")}
                </div>
                <h2 className="mb-2 text-2xl font-semibold tracking-tight">
                  <Link href={`/blog/${post.slug}`} className="hover:underline">
                    {post.title}
                  </Link>
                </h2>
                {post.excerpt ? (
                  <p className="mb-4 max-w-3xl leading-7 text-zinc-600">
                    {post.excerpt}
                  </p>
                ) : null}
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-sm font-semibold text-zinc-950 hover:underline"
                >
                  Ler post
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-zinc-600">
            Nenhum post publicado ainda.
          </div>
        )}
      </section>
    </main>
  );
}
