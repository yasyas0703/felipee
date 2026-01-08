import jsPDF from "jspdf";
import type { DebtItem, Vehicle } from "./types";
import { formatBRL } from "./money";

export function downloadDebtPdf(args: {
  plate: string;
  item: DebtItem;
}): void {
  const { plate, item } = args;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Comprovante / Guia (Demo)", 14, 18);

  doc.setFontSize(12);
  doc.text(`Placa: ${plate}`, 14, 30);
  doc.text(`Item: ${item.label}`, 14, 38);

  if ("amount" in item && typeof item.amount === "number") {
    doc.text(`Valor: ${formatBRL(item.amount)}`, 14, 46);
  }

  if (item.kind === "LICENCIAMENTO") {
    doc.text(`Status: ${item.status}`, 14, 54);
  }

  const filename = buildDebtFilename(plate, item);
  doc.save(filename);
}

function buildDebtFilename(plate: string, item: DebtItem): string {
  const p = plate.toUpperCase();

  if (item.kind === "IPVA") {
    const year = item.year ?? "";
    return `IPVA_${year}_${p}.pdf`;
  }

  if (item.kind === "MULTA") {
    return `MULTA_${p}.pdf`;
  }

  return `LICENCIAMENTO_${p}.pdf`;
}

export async function downloadCrlvPdf(args: {
  vehicle: Vehicle;
  issuedAtIso: string;
  qrDataUrl: string;
}): Promise<void> {
  const { vehicle, issuedAtIso, qrDataUrl } = args;

  const doc = new jsPDF({ unit: "pt", format: "a4" });

  doc.setFillColor(245, 246, 250);
  doc.rect(24, 24, 547, 794, "F");

  doc.setDrawColor(30, 64, 175);
  doc.setLineWidth(2);
  doc.rect(24, 24, 547, 794);

  doc.setFontSize(16);
  doc.text("CRLV-e (DEMO)", 40, 60);

  doc.setFontSize(10);
  doc.text(`Emissão: ${new Date(issuedAtIso).toLocaleString("pt-BR")}`, 40, 78);

  doc.setFontSize(12);
  const lines = [
    `PLACA: ${vehicle.placa || ""}`,
    `RENAVAM: ${vehicle.renavam || ""}`,
    `MARCA: ${vehicle.marca || ""}`,
    `MODELO: ${vehicle.modelo || ""}`,
    `ANO: ${vehicle.anoModelo || ""}`,
    `COR: ${vehicle.cor || ""}`,
  ];

  let y = 120;
  for (const line of lines) {
    doc.text(line, 40, y);
    y += 18;
  }

  // QR Code
  doc.text("QR Code de validação", 400, 120);
  doc.addImage(qrDataUrl, "PNG", 400, 132, 140, 140);

  doc.setFontSize(9);
  doc.text(
    "Aviso: este é um documento de demonstração.\nNão é um órgão oficial e não substitui documentos reais.",
    40,
    760,
  );

  doc.save(`CRLV_${vehicle.placa.toUpperCase()}.pdf`);
}
