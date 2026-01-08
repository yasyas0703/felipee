"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Alert, Input, Label } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { validatePlate } from "@/lib/plate";
import type { Uf, Vehicle } from "@/lib/types";
import { getMockVehicle } from "@/lib/mockData";
import { getAuth, pushHistory } from "@/lib/storage";
import { useConfig } from "@/lib/hooks";

const FIELDS: Array<{ key: keyof Vehicle; label: string }> = [
  { key: "placa", label: "PLACA" },
  { key: "marca", label: "MARCA" },
  { key: "modelo", label: "MODELO" },
  { key: "cor", label: "COR" },
  { key: "anoFabricacao", label: "ANO FABRICAÇÃO" },
  { key: "anoModelo", label: "ANO MODELO" },
  { key: "renavam", label: "RENAVAM" },
  { key: "chassi", label: "CHASSI" },
  { key: "combustivel", label: "COMBUSTÍVEL" },
  { key: "tipoVeiculo", label: "TIPO VEÍCULO" },
  { key: "especie", label: "ESPÉCIE" },
  { key: "tipoCarroceria", label: "TIPO CARROCERIA" },
  { key: "nacionalidade", label: "NACIONALIDADE" },
  { key: "numeroMotor", label: "NÚMERO DO MOTOR" },
  { key: "cilindradas", label: "CILINDRADAS" },
  { key: "numeroCaixaCambio", label: "NÚMERO CAIXA DE CÂMBIO" },
  { key: "numeroEixoTraseiro", label: "NÚMERO EIXO TRASEIRO" },
  { key: "numeroTerceiroEixo", label: "NÚMERO TERCEIRO EIXO" },
  { key: "quantidadeEixos", label: "QUANTIDADE DE EIXOS" },
  { key: "quantidadeLugares", label: "QUANTIDADE DE LUGARES" },
  { key: "pesoBrutoTotal", label: "PESO BRUTO TOTAL" },
  { key: "numeroCarroceria", label: "NÚMERO DA CARROCERIA" },
  { key: "potencia", label: "POTÊNCIA" },
  { key: "carga", label: "CARGA" },
];

export default function ConsultaPage() {
  const params = useParams<{ uf: Uf }>();
  const uf = params.uf;

  const config = useConfig();

  const [plate, setPlate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [atIso, setAtIso] = useState<string | null>(null);

  const canShow = useMemo(() => Boolean(vehicle && atIso), [vehicle, atIso]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      {!config.features.consulta ? (
        <Card className="mb-6 bg-gradient-to-br from-white to-blue-50">
          <Alert tone="info">
            Esta funcionalidade está desativada no painel administrativo.
          </Alert>
        </Card>
      ) : null}

      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-extrabold tracking-wide text-blue-700">
          Consulta básica
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900">
          Consulta Veicular
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600">
          Digite a placa e consulte dados básicos (somente leitura). Campos sem
          informação aparecem em branco.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card className="bg-gradient-to-br from-white to-blue-50">
          <div className="grid gap-2">
            <Label htmlFor="plate">Placa do veículo</Label>
            <Input
              id="plate"
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              placeholder="Ex.: ABC1D23"
              inputMode="text"
              autoCapitalize="characters"
            />
          </div>

          {error ? <Alert className="mt-4" tone="error">{error}</Alert> : null}

          <div className="mt-5 flex items-center gap-3">
            <Button
              type="button"
              disabled={!config.features.consulta}
              onClick={() => {
                const res = validatePlate(plate);
                if (!res.ok) {
                  setError(res.message);
                  setVehicle(null);
                  setAtIso(null);
                  return;
                }

                setError(null);
                const v = getMockVehicle(res.normalized, uf);
                const now = new Date().toISOString();
                setVehicle(v);
                setAtIso(now);

                const auth = getAuth();
                pushHistory(auth?.userId ?? null, {
                  id: `h_${crypto.randomUUID()}`,
                  type: "consulta",
                  plate: res.normalized,
                  uf,
                  at: now,
                  summary: `Consulta básica veicular (${res.normalized})`,
                });
              }}
            >
              Consultar veículo
            </Button>

            <div className="text-xs text-zinc-500">
              Formatos: <span className="font-semibold">AAA1234</span> e{" "}
              <span className="font-semibold">AAA1A23</span>
            </div>
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="border-b border-zinc-200 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
            <h2 className="text-sm font-extrabold tracking-wide">
              CONSULTA BÁSICA VEICULAR
            </h2>
            <p className="mt-1 text-xs text-white/80">
              Data e hora: {atIso ? new Date(atIso).toLocaleString("pt-BR") : ""}
            </p>
          </div>

          {!canShow ? (
            <div className="px-6 py-6 text-sm text-zinc-500">
              Preencha a placa e clique em “Consultar veículo”.
            </div>
          ) : (
            <div className="px-6 py-6">
              <div className="grid gap-3 sm:grid-cols-2">
                {FIELDS.map((f) => (
                  <div
                    key={f.key}
                    className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3"
                  >
                    <div className="text-[11px] font-extrabold tracking-wide text-zinc-600">
                      {f.label}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">
                      {(vehicle?.[f.key] as string) ?? ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
