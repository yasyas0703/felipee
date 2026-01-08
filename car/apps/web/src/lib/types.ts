export type Uf = "mg" | "sp";

export type Vehicle = {
  placa: string;
  marca: string;
  modelo: string;
  cor: string;
  anoFabricacao: string;
  anoModelo: string;
  renavam: string;
  chassi: string;
  combustivel: string;
  tipoVeiculo: string;
  especie: string;
  tipoCarroceria: string;
  nacionalidade: string;
  numeroMotor: string;
  cilindradas: string;
  numeroCaixaCambio: string;
  numeroEixoTraseiro: string;
  numeroTerceiroEixo: string;
  quantidadeEixos: string;
  quantidadeLugares: string;
  pesoBrutoTotal: string;
  numeroCarroceria: string;
  potencia: string;
  carga: string;
};

export type DebtKind = "IPVA" | "MULTA" | "LICENCIAMENTO";

export type DebtItem =
  | {
      kind: Exclude<DebtKind, "LICENCIAMENTO">;
      label: string;
      amount: number;
      year?: number;
    }
  | {
      kind: "LICENCIAMENTO";
      label: string;
      amount?: number;
      status: "Pendente" | "OK";
    };

export type PaymentOption = "avista" | "parcelado";
export type PaymentStatus = "Aguardando" | "Pago" | "Cancelado" | "Falha";

export type FeatureFlags = {
  consulta: boolean;
  debitos: boolean;
  crlv: boolean;
};

export type AdminConfig = {
  demoMode: boolean;
  serviceFee: number;
  monthlyInterest: number; // ex.: 0.049 = 4,9% ao mês
  features: FeatureFlags;
};

export type HistoryItem = {
  id: string;
  type: "consulta" | "debitos" | "pagamento" | "crlv";
  plate: string;
  uf: Uf;
  at: string; // ISO
  summary: string;
};

export type AuthState = {
  userId: string;
  name: string;
};
