export type PlateValidation =
  | { ok: true; normalized: string; kind: "mercosul" | "antiga" }
  | { ok: false; message: string };

function normalizePlate(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function validatePlate(raw: string): PlateValidation {
  const normalized = normalizePlate(raw);

  if (!normalized) {
    return { ok: false, message: "Digite a placa do veículo." };
  }

  const mercosul = /^[A-Z]{3}\d[A-Z]\d{2}$/;
  const antiga = /^[A-Z]{3}\d{4}$/;

  if (mercosul.test(normalized)) {
    return { ok: true, normalized, kind: "mercosul" };
  }

  if (antiga.test(normalized)) {
    return { ok: true, normalized, kind: "antiga" };
  }

  return {
    ok: false,
    message: "Placa inválida. Use o formato AAA1234 ou AAA1A23.",
  };
}
