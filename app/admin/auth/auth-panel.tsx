import Link from "next/link";
import type { ReactNode } from "react";

type AuthPanelProps = {
  children: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  footer?: ReactNode;
  sessionConfigured: boolean;
};

export function AuthPanel({
  children,
  eyebrow,
  title,
  description,
  footer,
  sessionConfigured,
}: AuthPanelProps) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#e4e4e7,transparent_34%),linear-gradient(135deg,#fafafa,#f4f4f5)] text-zinc-950">
      <section className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-[1fr_440px]">
        <div className="max-w-2xl">
          <Link href="/" className="mb-8 inline-flex text-sm font-semibold text-zinc-500 hover:underline">
            Voltar para o site
          </Link>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-zinc-500">
            {eyebrow}
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-600">{description}</p>

          <div className="mt-8 grid gap-3 text-sm text-zinc-600 sm:grid-cols-3">
            <div className="rounded-lg border border-zinc-200 bg-white/70 p-4">
              <strong className="block text-zinc-950">Sessao segura</strong>
              Cookie HTTP-only assinado.
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white/70 p-4">
              <strong className="block text-zinc-950">Conteudo protegido</strong>
              Admin e actions exigem login.
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white/70 p-4">
              <strong className="block text-zinc-950">Primeiro acesso</strong>
              Cadastro unico do administrador.
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-200/70">
          {!sessionConfigured ? (
            <div className="mb-5 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              Configure <strong>AUTH_SECRET</strong> no arquivo .env antes de entrar.
            </div>
          ) : null}
          {children}
          {footer ? <div className="mt-5 border-t border-zinc-100 pt-5">{footer}</div> : null}
        </div>
      </section>
    </main>
  );
}
