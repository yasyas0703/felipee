"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Alert, Input, Label } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { validatePlate } from "@/lib/plate";
import type { DebtItem, PaymentOption, PaymentStatus, Uf } from "@/lib/types";
import {
  getMockDebts,
  getMockVehicle,
} from "@/lib/mockData";
import { calcWithInterest, formatBRL, round2 } from "@/lib/money";
import { downloadDebtPdf } from "@/lib/pdf";
import { getAuth, pushHistory } from "@/lib/storage";
import { useConfig } from "@/lib/hooks";

function debtTotal(items: DebtItem[]): number {
  return round2(
    items.reduce((sum, it) => {
      if ("amount" in it && typeof it.amount === "number") return sum + it.amount;
      return sum;
    }, 0),
  );
}

export default function DebitosPage() {
  const params = useParams<{ uf: Uf }>();
  const uf = params.uf;

  const config = useConfig();
  const serviceFee = config.serviceFee;
  const monthlyInterest = config.monthlyInterest;

  const [plate, setPlate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [debts, setDebts] = useState<DebtItem[] | null>(null);
  const [step, setStep] = useState<"consulta" | "pagamento">("consulta");

  const [option, setOption] = useState<PaymentOption>("avista");
  const [installments, setInstallments] = useState(6);
  const [status, setStatus] = useState<PaymentStatus | null>(null);

  const totalDebts = useMemo(() => (debts ? debtTotal(debts) : 0), [debts]);

  const parcelado = useMemo(() => {
    const withInterest = calcWithInterest(totalDebts, installments, monthlyInterest);
    return {
      original: totalDebts,
      ...withInterest,
    };
  }, [installments, monthlyInterest, totalDebts]);

  const canContinue = Boolean(debts && debts.length > 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-extrabold tracking-wide text-blue-700">
          Débitos e pagamento
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900">
          Consulta de Débitos
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600">
          Consulte os débitos e continue para pagamento (à vista ou parcelado).
          Valores são demonstrativos (modo demo).
        </p>

        <div className="mt-5 flex items-center gap-2">
          <span
            className={
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold " +
              (step === "consulta"
                ? "bg-blue-600 text-white"
                : "bg-zinc-100 text-zinc-700")
            }
          >
            1. Consulta
          </span>
          <span className="text-xs text-zinc-400">→</span>
          <span
            className={
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold " +
              (step === "pagamento"
                ? "bg-blue-600 text-white"
                : "bg-zinc-100 text-zinc-700")
            }
          >
            2. Pagamento
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {!config.features.debitos ? (
          <Card className="md:col-span-2 bg-gradient-to-br from-white to-blue-50">
            <Alert tone="info">
              Esta funcionalidade está desativada no painel administrativo.
            </Alert>
          </Card>
        ) : null}

        <Card className="bg-gradient-to-br from-white to-blue-50">
          <div className="grid gap-2">
            <Label htmlFor="plate">Placa do veículo</Label>
            <Input
              id="plate"
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="Ex.: ABC1D23"
              autoCapitalize="characters"
            />
          </div>

          {error ? <Alert className="mt-4" tone="error">{error}</Alert> : null}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => {
                const res = validatePlate(plate);
                if (!res.ok) {
                  setError(res.message);
                  setDebts(null);
                  setStep("consulta");
                  return;
                }

                setError(null);
                const items = getMockDebts(res.normalized, uf);
                setDebts(items);
                setStep("consulta");

                const now = new Date().toISOString();
                const auth = getAuth();
                pushHistory(auth?.userId ?? null, {
                  id: `h_${crypto.randomUUID()}`,
                  type: "debitos",
                  plate: res.normalized,
                  uf,
                  at: now,
                  summary:
                    items.length === 0
                      ? `Consulta de débitos (nenhum encontrado) (${res.normalized})`
                      : `Consulta de débitos (${res.normalized})`,
                });
              }}
            >
              Consultar débitos
            </Button>

            <Button
              variant="secondary"
              type="button"
              disabled={!canContinue}
              onClick={() => setStep("pagamento")}
            >
              Continuar
            </Button>
          </div>

          <div className="mt-5 text-xs text-zinc-500">
            Validação automática de placa: <span className="font-semibold">AAA1234</span> e{" "}
            <span className="font-semibold">AAA1A23</span>
          </div>

          {debts && debts.length > 0 ? (
            <div className="mt-5 rounded-3xl border border-zinc-200 bg-white p-4">
              <p className="text-sm font-semibold text-zinc-900">Resumo</p>
              <div className="mt-2 grid gap-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-600">Total de débitos</span>
                  <span className="font-extrabold text-zinc-900">
                    {formatBRL(totalDebts)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-600">Taxa de serviço (à vista)</span>
                  <span className="font-extrabold text-zinc-900">
                    {formatBRL(serviceFee)}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </Card>

        <Card className="p-0 overflow-hidden">
          {step === "consulta" ? (
            <>
              <div className="border-b border-zinc-200 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
                <h2 className="text-sm font-extrabold tracking-wide">
                  DÉBITOS ENCONTRADOS
                </h2>
                <p className="mt-1 text-xs text-white/80">
                  Resultado da consulta e total consolidado
                </p>
              </div>
              {!debts ? (
                <div className="px-6 py-6 text-sm text-zinc-500">
                  Faça a consulta para ver os débitos.
                </div>
              ) : debts.length === 0 ? (
                <div className="px-6 py-6">
                  <Alert tone="info">Nenhum débito encontrado para esta placa.</Alert>
                </div>
              ) : (
                <div className="px-6 py-6">
                  <div className="grid gap-3">
                  {debts.map((d, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-zinc-900">
                          {d.label}
                        </p>
                        {d.kind === "LICENCIAMENTO" ? (
                          <p className="text-xs text-zinc-600">{d.status}</p>
                        ) : null}
                      </div>
                      <p className="text-sm font-extrabold text-zinc-900">
                        {"amount" in d && typeof d.amount === "number"
                          ? formatBRL(d.amount)
                          : ""}
                      </p>
                    </div>
                  ))}

                  <div className="mt-1 flex items-center justify-between rounded-2xl bg-zinc-900 px-4 py-3 text-white">
                    <span className="text-sm font-semibold">Total</span>
                    <span className="text-sm font-extrabold">
                      {formatBRL(totalDebts)}
                    </span>
                  </div>
                </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="border-b border-zinc-200 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
                <h2 className="text-sm font-extrabold tracking-wide">PAGAMENTO</h2>
                <p className="mt-1 text-xs text-white/80">
                  Escolha a modalidade e finalize
                </p>
              </div>

              {!debts || debts.length === 0 ? (
                <div className="px-6 py-6">
                  <Alert tone="info">
                    Primeiro consulte débitos. Se não houver débitos, não há o que pagar.
                  </Alert>
                </div>
              ) : (
                <div className="px-6 py-6 grid gap-4">
                  <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                    <p className="text-sm font-semibold text-zinc-900">
                      Confirme se este veículo é o correto
                    </p>
                    <p className="mt-1 text-sm text-zinc-600">
                      {(() => {
                        const res = validatePlate(plate);
                        const p = res.ok ? res.normalized : plate;
                        const v = getMockVehicle(p, uf);
                        return `${v.placa} • ${v.marca} ${v.modelo} • ${v.anoModelo}`;
                      })()}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setOption("avista")}
                      className={
                        "rounded-3xl border p-4 text-left transition duration-200 hover:shadow-md hover:shadow-blue-600/5 " +
                        (option === "avista"
                          ? "border-blue-300 bg-blue-50"
                          : "border-zinc-200 bg-white")
                      }
                    >
                      <p className="text-sm font-extrabold text-zinc-900">
                        À vista
                      </p>
                      <p className="mt-1 text-sm text-zinc-600">
                        Pague apenas a taxa de serviço e libere os PDFs.
                      </p>
                      <p className="mt-3 text-sm font-extrabold text-zinc-900">
                        Taxa: {formatBRL(serviceFee)}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOption("parcelado")}
                      className={
                        "rounded-3xl border p-4 text-left transition duration-200 hover:shadow-md hover:shadow-blue-600/5 " +
                        (option === "parcelado"
                          ? "border-blue-300 bg-blue-50"
                          : "border-zinc-200 bg-white")
                      }
                    >
                      <p className="text-sm font-extrabold text-zinc-900">
                        Parcelado
                      </p>
                      <p className="mt-1 text-sm text-zinc-600">
                        Parcelamento do total dos débitos com juros automáticos.
                      </p>
                      <p className="mt-3 text-sm font-extrabold text-zinc-900">
                        Total c/ juros: {formatBRL(parcelado.total)}
                      </p>
                    </button>
                  </div>

                  {option === "parcelado" ? (
                    <div className="rounded-3xl border border-zinc-200 bg-white p-4">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm font-semibold text-zinc-900">
                          Parcelas
                        </p>
                        <select
                          className="h-10 rounded-2xl border border-zinc-200 bg-white px-3 text-sm"
                          value={installments}
                          onChange={(e) => setInstallments(Number(e.target.value))}
                        >
                          {Array.from({ length: 11 }, (_, i) => i + 2).map((n) => (
                            <option key={n} value={n}>
                              {n}x
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="mt-3 grid gap-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-600">Valor original</span>
                          <span className="font-extrabold text-zinc-900">
                            {formatBRL(parcelado.original)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-600">Valor com juros</span>
                          <span className="font-extrabold text-zinc-900">
                            {formatBRL(parcelado.total)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-600">Por parcela</span>
                          <span className="font-extrabold text-zinc-900">
                            {formatBRL(parcelado.perInstallment)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-3xl border border-zinc-200 bg-white p-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-zinc-600">Taxa de serviço</span>
                        <span className="font-extrabold text-zinc-900">
                          {formatBRL(serviceFee)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4">
                    <p className="text-sm font-semibold text-zinc-900">
                      Status do pagamento
                    </p>
                    <p className="mt-1 text-sm text-zinc-600">
                      {status ? status : "—"}
                    </p>

                    {status === "Pago" ? (
                      <Alert className="mt-3" tone="success">
                        Pagamento aprovado. PDFs liberados para download.
                      </Alert>
                    ) : null}

                    {status === "Falha" ? (
                      <Alert className="mt-3" tone="error">
                        Falha no pagamento. Tente novamente ou escolha outra opção.
                      </Alert>
                    ) : null}

                    {status === "Cancelado" ? (
                      <Alert className="mt-3" tone="info">
                        Pagamento cancelado.
                      </Alert>
                    ) : null}

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                      <Button
                        type="button"
                        onClick={() => {
                          const res = validatePlate(plate);
                          if (!res.ok) {
                            setError(res.message);
                            return;
                          }
                          setError(null);

                          setStatus("Aguardando");
                          setTimeout(() => {
                            setStatus("Pago");

                            const now = new Date().toISOString();
                            const auth = getAuth();
                            pushHistory(auth?.userId ?? null, {
                              id: `h_${crypto.randomUUID()}`,
                              type: "pagamento",
                              plate: res.normalized,
                              uf,
                              at: now,
                              summary:
                                option === "avista"
                                  ? `Pagamento à vista (taxa) (${res.normalized})`
                                  : `Pagamento parcelado (${installments}x) (${res.normalized})`,
                            });
                          }, 1500);
                        }}
                      >
                        Confirmar pagamento
                      </Button>

                      <Button
                        variant="ghost"
                        type="button"
                        onClick={() => setStatus("Falha")}
                      >
                        Simular falha
                      </Button>

                      <Button
                        variant="secondary"
                        type="button"
                        onClick={() => setStatus("Cancelado")}
                      >
                        Cancelar
                      </Button>
                    </div>

                    {status === "Pago" ? (
                      <div className="mt-5 grid gap-3">
                        {debts.map((d, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-left transition hover:bg-zinc-50"
                            onClick={() => {
                              const res = validatePlate(plate);
                              if (!res.ok) return;
                              downloadDebtPdf({ plate: res.normalized, item: d });
                            }}
                          >
                            <div>
                              <p className="text-sm font-semibold text-zinc-900">
                                Baixar PDF: {d.label}
                              </p>
                              <p className="text-xs text-zinc-500">
                                Arquivo padronizado (ex.: IPVA_2025_PLACA.pdf)
                              </p>
                            </div>
                            <span className="text-sm font-extrabold text-blue-700">
                              Download
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
