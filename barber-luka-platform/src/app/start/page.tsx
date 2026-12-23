import { redirect } from "next/navigation";
import { requireAccess } from "@/lib/access";
import Questionnaire from "./Questionnaire";

export const dynamic = "force-dynamic";

export default async function Start() {
  const gate = await requireAccess();
  if ("error" in gate) redirect(gate.error === "signin" ? "/api/auth/login" : "/account?need=payment");
  return (
    <main className="mx-auto max-w-3xl px-6 pt-8">
      <p className="eyebrow mb-4">Konsulta</p>
      <h1 className="display mb-10 text-5xl">Le të njihemi.</h1>
      <Questionnaire />
    </main>
  );
}
