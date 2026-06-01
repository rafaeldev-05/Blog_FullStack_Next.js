import "server-only";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionCookieValue } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";

export async function hasAdminUser() {
  const adminCount = await prisma.user.count({
    where: {
      passwordHash: {
        not: null,
      },
    },
  });

  return adminCount > 0;
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const session = await verifyAdminSessionCookieValue(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
    },
  });

  if (!user?.passwordHash) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}

export async function assertAdminAuthenticated() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    throw new Error("Acesso administrativo nao autorizado.");
  }

  return admin;
}

export async function assertSameOriginRequest() {
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin");
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");

  if (!origin || !host) {
    return;
  }

  let originHost = "";

  try {
    originHost = new URL(origin).host;
  } catch {
    throw new Error("Origem da requisicao administrativa invalida.");
  }

  if (originHost !== host) {
    throw new Error("Origem da requisicao administrativa invalida.");
  }
}
