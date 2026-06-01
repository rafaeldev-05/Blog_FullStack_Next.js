import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentAdmin, hasAdminUser } from "@/lib/admin-auth";
import { hasAdminSessionSecret } from "@/lib/admin-session";
import { AuthPanel } from "../auth/auth-panel";
import { LoginForm } from "../auth/login-form";

export default async function AdminLoginPage() {
  await connection();

  if (!(await hasAdminUser())) {
    redirect("/admin/setup");
  }

  if (await getCurrentAdmin()) {
    redirect("/admin");
  }

  const sessionConfigured = hasAdminSessionSecret();

  return (
    <AuthPanel
      eyebrow="CBS Admin"
      title="Seu painel protegido, sem atrito."
      description="Entre para criar, revisar e publicar os posts do blog com uma camada simples de seguranca para o projeto."
      sessionConfigured={sessionConfigured}
      footer={
        <p className="text-sm text-zinc-600">
          Ainda nao criou o primeiro acesso?{" "}
          <Link href="/admin/setup" className="font-semibold text-zinc-950 hover:underline">
            Ir para cadastro
          </Link>
        </p>
      }
    >
      <LoginForm disabled={!sessionConfigured} />
    </AuthPanel>
  );
}
