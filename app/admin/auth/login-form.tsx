"use client";

import { useActionState } from "react";
import { loginAdmin, type AuthActionState } from "./actions";

const initialState: AuthActionState = {
  message: "",
};

type LoginFormProps = {
  disabled?: boolean;
};

export function LoginForm({ disabled = false }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(loginAdmin, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Area administrativa
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">Entrar no painel</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Use o email e senha cadastrados no primeiro acesso.
        </p>
      </div>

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
          autoComplete="current-password"
          className="h-11 rounded-md border border-zinc-300 px-3 text-sm outline-none transition focus:border-zinc-900"
          placeholder="Sua senha"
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
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
