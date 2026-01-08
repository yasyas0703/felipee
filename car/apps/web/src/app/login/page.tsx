"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Alert, Input, Label } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/hooks";
import { setAuth } from "@/lib/storage";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const [name, setName] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const info = useMemo(() => {
    if (!auth) return null;
    return "Você já está logado. O login é opcional: ele só serve para salvar histórico de pagamentos e CRLVs.";
  }, [auth]);

  const displayName = auth?.name ?? name;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-extrabold tracking-wide text-blue-700">
          Conta (opcional)
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900">
          Login
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Sem login você usa tudo. Com login, o histórico de pagamentos e CRLVs
          fica salvo no dispositivo.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-800">
            Sem obrigação de cadastro
          </span>
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
            Histórico local
          </span>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            Transparência (modo demo)
          </span>
        </div>
      </div>

      <div className="mt-6">
        <Card className="bg-gradient-to-br from-white to-blue-50">
          {info ? <Alert className="mb-4">{info}</Alert> : null}
          {localError ? (
            <Alert className="mb-4" tone="error">
              {localError}
            </Alert>
          ) : null}

          <div className="grid gap-2">
            <Label htmlFor="name">Seu nome</Label>
            <Input
              id="name"
              value={displayName}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Yasmin"
              autoComplete="name"
            />
            <p className="text-xs text-zinc-500">
              Usado apenas para identificar seu histórico neste dispositivo.
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={() => {
                const trimmed = displayName.trim();
                if (!trimmed) {
                  setLocalError("Digite seu nome para entrar.");
                  return;
                }

                setLocalError(null);
                setAuth({
                  userId: `u_${trimmed.toLowerCase().replace(/\s+/g, "_")}`,
                  name: trimmed,
                });
                router.push("/historico");
              }}
              type="button"
            >
              Entrar
            </Button>

            <Button
              variant="secondary"
              onClick={() => {
                setAuth(null);
                setName("");
                setLocalError(null);
              }}
              type="button"
            >
              Sair
            </Button>

            <Button
              as="link"
              href="/"
              variant="ghost"
            >
              Voltar
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
