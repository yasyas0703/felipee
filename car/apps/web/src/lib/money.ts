export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calcWithInterest(
  original: number,
  installments: number,
  monthlyRate: number,
): { total: number; perInstallment: number } {
  const r = monthlyRate;

  if (installments <= 1 || r <= 0) {
    return { total: round2(original), perInstallment: round2(original) };
  }

  // Juros compostos simplificado
  const total = original * Math.pow(1 + r, installments);
  return { total: round2(total), perInstallment: round2(total / installments) };
}
