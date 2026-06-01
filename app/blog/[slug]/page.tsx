import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  await connection();
  const { slug } = await params;

  const post = await prisma.post.findFirst({
    where: { slug, published: true },
  });

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <article className="mx-auto max-w-3xl px-5 py-12">
        <Link href="/" className="mb-8 inline-flex text-sm font-semibold hover:underline">
          Voltar para o blog
        </Link>
        <p className="mb-3 text-sm text-zinc-500">
          {post.createdAt.toLocaleDateString("pt-BR")}
        </p>
        <h1 className="mb-5 text-4xl font-bold tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        {post.excerpt ? (
          <p className="mb-8 text-xl leading-8 text-zinc-600">{post.excerpt}</p>
        ) : null}
        {post.imageUrl ? (
          <Image
            src={post.imageUrl}
            alt=""
            width={1200}
            height={630}
            priority
            className="mb-8 aspect-[16/9] w-full rounded-lg object-cover shadow-sm"
          />
        ) : null}
        <div className="whitespace-pre-wrap rounded-lg border border-zinc-200 bg-white p-6 text-lg leading-8 shadow-sm">
          {post.content}
        </div>
      </article>
    </main>
  );
}
