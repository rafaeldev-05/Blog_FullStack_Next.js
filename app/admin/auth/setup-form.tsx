"use client";

import { useActionState } from "react";
import { setupAdmin, type AuthActionState } from "./actions";

const initialState: AuthActionState = {
  message: "",
};

type SetupFormProps = {
  disabled?: boolean;
};

export function SetupForm({ disabled = false }: SetupFormProps) {
  const [state, formAction, pending] = useActionState(setupAdmin, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Primeiro acesso
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">Cadastrar administrador</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Crie o usuario que tera acesso ao painel de posts.
        </p>
      </div>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Nome</span>
        <input
          name="name"
          required
          autoComplete="name"
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none transition focus:border-zinc-900"
          placeholder="Seu nome"
        />
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Email</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none transition focus:border-zinc-900"
          placeholder="voce@email.com"
        />
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Senha</span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none transition focus:border-zinc-900"
          placeholder="Minimo de 8 caracteres"
        />
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium text-zinc-800">Confirmar senha</span>
        <input
          type="password"
          name="passwordConfirmation"
          required
          minLength={8}
          autoComplete="new-password"
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none transition focus:border-zinc-900"
          placeholder="Repita a senha"
        />
      </label>

      {state.message ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={disabled || pending}
        className="h-11 rounded-md bg-zinc-950 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
      >
        {pending ? "Criando acesso..." : "Criar acesso"}
      </button>
    </form>
  );
}
