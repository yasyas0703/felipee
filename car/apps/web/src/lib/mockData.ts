import type { DebtItem, Uf, Vehicle } from "./types";

const EMPTY_VEHICLE: Vehicle = {
  placa: "",
  marca: "",
  modelo: "",
  cor: "",
  anoFabricacao: "",
  anoModelo: "",
  renavam: "",
  chassi: "",
  combustivel: "",
  tipoVeiculo: "",
  especie: "",
  tipoCarroceria: "",
  nacionalidade: "",
  numeroMotor: "",
  cilindradas: "",
  numeroCaixaCambio: "",
  numeroEixoTraseiro: "",
  numeroTerceiroEixo: "",
  quantidadeEixos: "",
  quantidadeLugares: "",
  pesoBrutoTotal: "",
  numeroCarroceria: "",
  potencia: "",
  carga: "",
};

const VEHICLES: Record<string, Partial<Vehicle>> = {
  ABC1D23: {
    placa: "ABC1D23",
    renavam: "12345678901",
    marca: "GM",
    modelo: "Corsa Wind",
    anoModelo: "2002",
    anoFabricacao: "2001",
    cor: "Prata",
    combustivel: "Gasolina",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  DEF2E34: {
    placa: "DEF2E34",
    renavam: "23456789012",
    marca: "Volkswagen",
    modelo: "Gol G4",
    anoModelo: "2008",
    anoFabricacao: "2007",
    cor: "Preto",
    combustivel: "Flex",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  GHI3F45: {
    placa: "GHI3F45",
    renavam: "34567890123",
    marca: "Fiat",
    modelo: "Uno Mille",
    anoModelo: "2005",
    anoFabricacao: "2004",
    cor: "Vermelho",
    combustivel: "Gasolina",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  JKL4G56: {
    placa: "JKL4G56",
    renavam: "45678901234",
    marca: "Ford",
    modelo: "Fiesta",
    anoModelo: "2011",
    anoFabricacao: "2010",
    cor: "Branco",
    combustivel: "Flex",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  MNO5H67: {
    placa: "MNO5H67",
    renavam: "56789012345",
    marca: "Chevrolet",
    modelo: "Onix",
    anoModelo: "2016",
    anoFabricacao: "2015",
    cor: "Cinza",
    combustivel: "Flex",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  PQR6I78: {
    placa: "PQR6I78",
    renavam: "67890123456",
    marca: "Hyundai",
    modelo: "HB20",
    anoModelo: "2019",
    anoFabricacao: "2018",
    cor: "Azul",
    combustivel: "Flex",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  STU7J89: {
    placa: "STU7J89",
    renavam: "78901234567",
    marca: "Toyota",
    modelo: "Corolla",
    anoModelo: "2014",
    anoFabricacao: "2013",
    cor: "Prata",
    combustivel: "Flex",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  VWX8K90: {
    placa: "VWX8K90",
    renavam: "89012345678",
    marca: "Honda",
    modelo: "Civic",
    anoModelo: "2017",
    anoFabricacao: "2016",
    cor: "Preto",
    combustivel: "Flex",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  YZA9L12: {
    placa: "YZA9L12",
    renavam: "90123456789",
    marca: "Renault",
    modelo: "Sandero",
    anoModelo: "2013",
    anoFabricacao: "2012",
    cor: "Branco",
    combustivel: "Flex",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
  BCD0M34: {
    placa: "BCD0M34",
    renavam: "01234567890",
    marca: "Nissan",
    modelo: "Versa",
    anoModelo: "2020",
    anoFabricacao: "2019",
    cor: "Cinza",
    combustivel: "Flex",
    tipoVeiculo: "Automóvel",
    nacionalidade: "Nacional",
  },
};

export function getMockVehicle(plate: string, uf: Uf): Vehicle {
  void uf;
  const found = VEHICLES[plate];
  return { ...EMPTY_VEHICLE, ...(found ?? {}), placa: plate };
}

function hashPlate(plate: string): number {
  let h = 0;
  for (const ch of plate) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export function getMockDebts(plate: string, uf: Uf): DebtItem[] {
  void uf;
  // Modo demo: placas conhecidas sempre retornam algo útil.
  const demo = plate in VEHICLES;
  const h = hashPlate(plate);

  // Algumas placas (não-demo) retornam zero débitos.
  if (!demo && h % 5 === 0) return [];

  const year = 2025;
  const ipva = 850 + (h % 700);
  const multa = h % 2 === 0 ? 180 + (h % 220) : 0;

  const items: DebtItem[] = [
    {
      kind: "IPVA",
      label: `IPVA ${year}`,
      amount: Math.round(ipva * 100) / 100,
      year,
    },
  ];

  if (multa > 0) {
    items.push({
      kind: "MULTA",
      label: "Multa de Trânsito",
      amount: Math.round(multa * 100) / 100,
    });
  }

  items.push({
    kind: "LICENCIAMENTO",
    label: "Licenciamento",
    status: h % 3 === 0 ? "OK" : "Pendente",
    amount: 210,
  });

  return items;
}

export const DEFAULT_SERVICE_FEE = 39.9;
export const DEFAULT_MONTHLY_INTEREST = 0.049; // 4,9% ao mês (demo)
