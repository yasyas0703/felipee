"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Alert, Input, Label } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { validatePlate } from "@/lib/plate";
import type { PaymentStatus, Uf } from "@/lib/types";
import { getMockVehicle } from "@/lib/mockData";
import { formatBRL } from "@/lib/money";
import { makeQrDataUrl } from "@/lib/qr";
import { downloadCrlvPdf } from "@/lib/pdf";
import { getAuth, pushHistory } from "@/lib/storage";
import { useConfig } from "@/lib/hooks";

export default function CrlvPage() {
  const params = useParams<{ uf: Uf }>();
  const uf = params.uf;

  const config = useConfig();
  const serviceFee = config.serviceFee;

  const [plate, setPlate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [issuedAt, setIssuedAt] = useState<string | null>(null);
  const [status, setStatus] = useState<PaymentStatus | null>(null);

  const vehicle = useMemo(() => {
    const res = validatePlate(plate);
    if (!res.ok) return null;
    return getMockVehicle(res.normalized, uf);
  }, [plate, uf]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-extrabold tracking-wide text-blue-700">
          CRLV digital (demo)
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900">
          Emissão do CRLV Digital
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600">
          Digite a placa, gere o QR Code e confirme o pagamento para emitir.
          Após pago, você pode visualizar, baixar e imprimir.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {!config.features.crlv ? (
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
              onClick={async () => {
                const res = validatePlate(plate);
                if (!res.ok) {
                  setError(res.message);
                  setQr(null);
                  setIssuedAt(null);
                  setStatus(null);
                  return;
                }

                setError(null);
                const now = new Date().toISOString();
                setIssuedAt(now);
                setStatus("Aguardando");

                const payload = {
                  plate: res.normalized,
                  uf,
                  issuedAt: now,
                  paymentStatus: "Aguardando",
                };

                const dataUrl = await makeQrDataUrl(payload);
                setQr(dataUrl);

                const auth = getAuth();
                pushHistory(auth?.userId ?? null, {
                  id: `h_${crypto.randomUUID()}`,
                  type: "crlv",
                  plate: res.normalized,
                  uf,
                  at: now,
                  summary: `Geração de QR do CRLV (${res.normalized})`,
                });
              }}
            >
              Gerar QR Code
            </Button>

            <Button
              variant="secondary"
              type="button"
              onClick={() => window.print()}
              disabled={!qr || status !== "Pago"}
            >
              Imprimir
            </Button>
          </div>

          <div className="mt-6 rounded-3xl border border-zinc-200 bg-white p-5">
            <p className="text-sm font-semibold text-zinc-900">
              Taxa de serviço (emissão)
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              {formatBRL(serviceFee)}
            </p>

            <div className="mt-4">
              <p className="text-sm font-semibold text-zinc-900">
                Status do pagamento
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                {status ? status : "—"}
              </p>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Button
                  type="button"
                  onClick={() => {
                    if (!qr) {
                      setError("Gere o QR Code antes de confirmar o pagamento.");
                      return;
                    }
                    setError(null);
                    setStatus("Aguardando");
                    setTimeout(() => {
                      setStatus("Pago");

                      // Atualiza o QR com status "Pago" para ficar realmente dinâmico.
                      const res2 = validatePlate(plate);
                      if (res2.ok) {
                        const now2 = new Date().toISOString();
                        setIssuedAt((prev) => prev ?? now2);
                        void makeQrDataUrl({
                          plate: res2.normalized,
                          uf,
                          issuedAt: issuedAt ?? now2,
                          paymentStatus: "Pago",
                        }).then(setQr);
                      }

                      const res = validatePlate(plate);
                      if (!res.ok) return;

                      const now = new Date().toISOString();
                      const auth = getAuth();
                      pushHistory(auth?.userId ?? null, {
                        id: `h_${crypto.randomUUID()}`,
                        type: "pagamento",
                        plate: res.normalized,
                        uf,
                        at: now,
                        summary: `Pagamento CRLV (taxa) (${res.normalized})`,
                      });
                    }, 1400);
                  }}
                >
                  Confirmar pagamento
                </Button>

                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => {
                    if (!qr) {
                      setError("Gere o QR Code antes de simular uma falha.");
                      return;
                    }
                    setError(null);
                    setStatus("Falha");
                  }}
                >
                  Simular falha
                </Button>

                <Button
                  variant="secondary"
                  type="button"
                  disabled={!qr || status !== "Pago" || !vehicle || !issuedAt}
                  onClick={async () => {
                    if (!vehicle || !issuedAt || !qr) return;
                    await downloadCrlvPdf({ vehicle, issuedAtIso: issuedAt, qrDataUrl: qr });
                  }}
                >
                  Baixar PDF
                </Button>
              </div>

              {status === "Falha" ? (
                <Alert className="mt-4" tone="error">
                  Falha no pagamento. O CRLV não foi liberado.
                </Alert>
              ) : null}

              {status === "Pago" ? (
                <Alert className="mt-4" tone="success">
                  Pago. O CRLV digital está liberado para visualização/baixar/imprimir.
                </Alert>
              ) : null}
            </div>
          </div>
        </Card>

        <Card className="p-0 overflow-hidden print:border-none print:shadow-none">
          <div className="border-b border-zinc-200 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
            <h2 className="text-sm font-extrabold tracking-wide">CRLV DIGITAL</h2>
            <p className="mt-1 text-xs text-white/80">
              Visual semelhante a um documento oficial (demo)
            </p>
          </div>

          {!vehicle || !qr || !issuedAt ? (
            <div className="px-6 py-6 text-sm text-zinc-500">
              Gere o QR Code para visualizar o documento.
            </div>
          ) : status !== "Pago" ? (
            <div className="px-6 py-6">
              <Alert tone="info">Aguardando pagamento para exibir o CRLV.</Alert>
            </div>
          ) : (
            <div className="px-6 py-6">
              <div className="rounded-3xl border border-blue-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-extrabold tracking-wide text-blue-700">
                    CRLV-e
                  </p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900">
                    {vehicle.placa} • {uf.toUpperCase()}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Emissão: {new Date(issuedAt).toLocaleString("pt-BR")}
                  </p>
                </div>
                <Image
                  src={qr}
                  alt="QR Code"
                  width={112}
                  height={112}
                  className="h-28 w-28 rounded-2xl border border-zinc-200 bg-white p-2"
                  unoptimized
                />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-zinc-50 px-4 py-3">
                  <div className="text-[11px] font-extrabold text-zinc-600">MARCA</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">
                    {vehicle.marca}
                  </div>
                </div>
                <div className="rounded-2xl bg-zinc-50 px-4 py-3">
                  <div className="text-[11px] font-extrabold text-zinc-600">MODELO</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">
                    {vehicle.modelo}
                  </div>
                </div>
                <div className="rounded-2xl bg-zinc-50 px-4 py-3">
                  <div className="text-[11px] font-extrabold text-zinc-600">RENAVAM</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">
                    {vehicle.renavam}
                  </div>
                </div>
                <div className="rounded-2xl bg-zinc-50 px-4 py-3">
                  <div className="text-[11px] font-extrabold text-zinc-600">ANO</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">
                    {vehicle.anoModelo}
                  </div>
                </div>
              </div>

              <p className="mt-5 text-xs text-zinc-500">
                Aviso: demonstração. Não é documento oficial.
              </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
