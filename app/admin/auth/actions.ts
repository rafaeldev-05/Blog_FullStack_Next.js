"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { assertSameOriginRequest, hasAdminUser } from "@/lib/admin-auth";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSessionCookieValue,
} from "@/lib/admin-session";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export type AuthActionState = {
  message: string;
};

function fail(message: string): AuthActionState {
  return { message };
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getPasswordValidationMessage(password: string) {
  if (password.length < 8) {
    return "A senha deve ter pelo menos 8 caracteres.";
  }

  if (password.length > 128) {
    return "A senha deve ter no maximo 128 caracteres.";
  }

  return "";
}

async function createSession(userId: number) {
  const cookieStore = await cookies();
  const cookieValue = await createAdminSessionCookieValue(userId);

  cookieStore.set(ADMIN_SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    maxAge: ADMIN_SESSION_MAX_AGE,
    path: "/admin",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function setupAdmin(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  await assertSameOriginRequest();

  if (await hasAdminUser()) {
    redirect("/admin/login");
  }

  const name = readString(formData, "name");
  const email = normalizeEmail(readString(formData, "email"));
  const password = readString(formData, "password");
  const passwordConfirmation = readString(formData, "passwordConfirmation");

  if (!name || !email || !password) {
    return fail("Preencha nome, email e senha.");
  }

  if (name.length > 191) {
    return fail("Nome deve ter no maximo 191 caracteres.");
  }

  if (!validateEmail(email) || email.length > 191) {
    return fail("Informe um email valido.");
  }

  const passwordValidationMessage = getPasswordValidationMessage(password);

  if (passwordValidationMessage) {
    return fail(passwordValidationMessage);
  }

  if (password !== passwordConfirmation) {
    return fail("A confirmacao de senha nao confere.");
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
    },
    create: {
      name,
      email,
      passwordHash,
    },
    select: { id: true },
  });

  await createSession(user.id);
  redirect("/admin");
}

export async function loginAdmin(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  await assertSameOriginRequest();

  const email = normalizeEmail(readString(formData, "email"));
  const password = readString(formData, "password");

  if (!email || !password) {
    return fail("Informe email e senha.");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      passwordHash: true,
    },
  });

  if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
    return fail("Email ou senha invalidos.");
  }

  await createSession(user.id);
  redirect("/admin");
}

export async function logoutAdmin() {
  const cookieStore = await cookies();

  cookieStore.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    maxAge: 0,
    path: "/admin",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  redirect("/admin/login");
}
