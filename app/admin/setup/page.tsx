import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentAdmin, hasAdminUser } from "@/lib/admin-auth";
import { hasAdminSessionSecret } from "@/lib/admin-session";
import { AuthPanel } from "../auth/auth-panel";
import { SetupForm } from "../auth/setup-form";

export default async function AdminSetupPage() {
  await connection();

  if (await getCurrentAdmin()) {
    redirect("/admin");
  }

  if (await hasAdminUser()) {
    redirect("/admin/login");
  }

  const sessionConfigured = hasAdminSessionSecret();

  return (
    <AuthPanel
      eyebrow="Configurar admin"
      title="Crie o primeiro acesso do painel."
      description="Esse cadastro inicial transforma o admin em uma area privada, com senha criptografada no banco e sessao segura no navegador."
      sessionConfigured={sessionConfigured}
      footer={
        <p className="text-sm text-zinc-600">
          Ja existe um administrador?{" "}
          <Link href="/admin/login" className="font-semibold text-zinc-950 hover:underline">
            Entrar no painel
          </Link>
        </p>
      }
    >
      <SetupForm disabled={!sessionConfigured} />
    </AuthPanel>
  );
}
