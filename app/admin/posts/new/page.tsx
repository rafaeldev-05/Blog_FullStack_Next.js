import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { PostForm } from "../post-form";

export default async function NewPostPage() {
  await requireAdmin();

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <section className="mx-auto max-w-3xl px-5 py-10">
        <Link href="/admin" className="mb-6 inline-flex text-sm font-semibold hover:underline">
          Voltar para admin
        </Link>
        <h1 className="mb-6 text-3xl font-bold tracking-tight">Novo post</h1>
        <PostForm />
      </section>
    </main>
  );
}
