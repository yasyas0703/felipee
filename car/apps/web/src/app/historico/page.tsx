"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Field";
import { useAuth, useHistory } from "@/lib/hooks";

export default function HistoricoPage() {
  const auth = useAuth();
  const items = useHistory(auth?.userId ?? null);
  const logged = Boolean(auth);

  const empty = useMemo(() => items.length === 0, [items]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-blue-700">
              Acompanhamento
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900">
              Histórico
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              {logged
                ? "Seu histórico fica salvo no dispositivo."
                : "Sem login, o histórico vale só nesta sessão."}
            </p>
          </div>

          <Link
            href="/login"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            Login (opcional)
          </Link>
        </div>
      </div>

      {empty ? (
        <div className="rounded-3xl border border-zinc-200 bg-white p-6">
          <Alert tone="info">
            Nenhuma ação registrada ainda. Faça uma consulta ou pagamento para
            aparecer aqui.
          </Alert>
          <div className="mt-4">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full bg-blue-600 px-5 text-sm font-extrabold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
            >
              Começar agora
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((it) => (
            <Card key={it.id} className="p-5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {it.summary}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(it.at).toLocaleString("pt-BR")} • {it.uf.toUpperCase()} • {it.plate}
                  </p>
                </div>
                <span className="mt-2 inline-flex w-fit rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 sm:mt-0">
                  {it.type}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
