"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Alert, Input, Label } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { DEFAULT_CONFIG, getConfig, resetConfig, setConfig } from "@/lib/config";
import { useConfig } from "@/lib/hooks";

export default function AdminPage() {
  const cfg = useConfig();

  const [serviceFee, setServiceFee] = useState(String(cfg.serviceFee));
  const [monthlyInterest, setMonthlyInterest] = useState(String(cfg.monthlyInterest));
  const [demoMode, setDemoMode] = useState(cfg.demoMode);
  const [consulta, setConsulta] = useState(cfg.features.consulta);
  const [debitos, setDebitos] = useState(cfg.features.debitos);
  const [crlv, setCrlv] = useState(cfg.features.crlv);
  const [message, setMessage] = useState<string | null>(null);

  const parsed = useMemo(() => {
    const fee = Number(serviceFee.replace(",", "."));
    const interest = Number(monthlyInterest.replace(",", "."));
    return {
      fee,
      interest,
      ok:
        Number.isFinite(fee) && fee >= 0 && Number.isFinite(interest) && interest >= 0,
    };
  }, [monthlyInterest, serviceFee]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-extrabold tracking-wide text-blue-700">Admin (demo)</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900">
          Painel administrativo
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Ajuste taxa e juros, e ative/desative funcionalidades. Tudo é local (localStorage) e serve para demonstração.
        </p>
      </div>

      <div className="mt-6 grid gap-4">
        {message ? <Alert tone="info">{message}</Alert> : null}

        <Card className="bg-gradient-to-br from-white to-blue-50">
          <p className="text-sm font-semibold text-zinc-900">Configurações financeiras</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="fee">Taxa de serviço (R$)</Label>
              <Input
                id="fee"
                value={serviceFee}
                onChange={(e) => setServiceFee(e.target.value)}
                placeholder={String(DEFAULT_CONFIG.serviceFee)}
                inputMode="decimal"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="interest">Juros mensal (ex.: 0.049)</Label>
              <Input
                id="interest"
                value={monthlyInterest}
                onChange={(e) => setMonthlyInterest(e.target.value)}
                placeholder={String(DEFAULT_CONFIG.monthlyInterest)}
                inputMode="decimal"
              />
            </div>
          </div>

          {!parsed.ok ? (
            <Alert className="mt-4" tone="error">
              Valores inválidos. Use números (ex.: 39.9 e 0.049).
            </Alert>
          ) : null}

          <div className="mt-4 flex items-center gap-3">
            <input
              id="demo"
              type="checkbox"
              checked={demoMode}
              onChange={(e) => setDemoMode(e.target.checked)}
            />
            <Label htmlFor="demo">Modo demo</Label>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-white to-blue-50">
          <p className="text-sm font-semibold text-zinc-900">Funcionalidades</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3">
              <input type="checkbox" checked={consulta} onChange={(e) => setConsulta(e.target.checked)} />
              <span className="text-sm font-semibold text-zinc-900">Consulta</span>
            </label>
            <label className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3">
              <input type="checkbox" checked={debitos} onChange={(e) => setDebitos(e.target.checked)} />
              <span className="text-sm font-semibold text-zinc-900">Débitos</span>
            </label>
            <label className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3">
              <input type="checkbox" checked={crlv} onChange={(e) => setCrlv(e.target.checked)} />
              <span className="text-sm font-semibold text-zinc-900">CRLV</span>
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => {
                if (!parsed.ok) return;
                setConfig({
                  demoMode,
                  serviceFee: parsed.fee,
                  monthlyInterest: parsed.interest,
                  features: { consulta, debitos, crlv },
                });
                setMessage("Configurações salvas.");
              }}
            >
              Salvar
            </Button>

            <Button
              variant="secondary"
              type="button"
              onClick={() => {
                resetConfig();
                const fresh = getConfig();
                setServiceFee(String(fresh.serviceFee));
                setMonthlyInterest(String(fresh.monthlyInterest));
                setDemoMode(fresh.demoMode);
                setConsulta(fresh.features.consulta);
                setDebitos(fresh.features.debitos);
                setCrlv(fresh.features.crlv);
                setMessage("Configurações restauradas para o padrão.");
              }}
            >
              Restaurar padrão
            </Button>

            <Button as="link" href="/" variant="ghost">
              Voltar
            </Button>
          </div>
        </Card>

        <Card>
          <p className="text-xs text-zinc-500">
            Dica: este painel é só para demonstração (não há autenticação/admin real).
          </p>
        </Card>
      </div>
    </div>
  );
}
