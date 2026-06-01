import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { PostForm } from "../../post-form";

type EditPostPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  await connection();
  await requireAdmin();
  const { id } = await params;

  const post = await prisma.post.findUnique({
    where: { id: Number(id) },
  });

  if (!post) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <section className="mx-auto max-w-3xl px-5 py-10">
        <Link href="/admin" className="mb-6 inline-flex text-sm font-semibold hover:underline">
          Voltar para admin
        </Link>
        <h1 className="mb-6 text-3xl font-bold tracking-tight">Editar post</h1>
        <PostForm post={post} />
      </section>
    </main>
  );
}
