export interface ProductForm {
  nome: string;
  material: string;
  cor: string;
  tamanho: string;
  pesoGramas: number;
  categoria: string;
  templatePacote: "pequeno" | "medio" | "grande";
}

export interface PriceCalculation {
  custoMaterial: number;
  precoVenda: number;
  lucro: number;
  pesoKg: number;
}

export interface GeneratedProduct {
  titulo: string;
  descricao: string;
  tags: string[];
  preco: PriceCalculation;
  imagens: string[];
  dimensoesPacote: { largura: number; altura: number; profundidade: number };
}

export const CATEGORIAS = [
  "Decoração",
  "Brinquedos",
  "Utilidades",
  "Organizadores",
  "Miniaturas",
  "Chaveiros",
  "Vasos",
  "Luminárias",
  "Suportes",
  "Games e Geek",
  "Anime e Mangá",
  "Datas Comemorativas",
  "Peças Automotivas",
  "Animais e Pets",
  "Jardim e Plantas",
  "Cozinha",
  "Escritório",
  "Moda e Acessórios",
  "Peças para Impressora 3D",
  "Outros",
];

export const MATERIAIS = [
  "PLA",
  "PLA+ (PLA Plus)",
  "SILK PLA",
  "PLA Marmorizado",
  "PETG",
  "PETG CF (fibra de carbono)",
  "ABS",
  "ASA",
  "TPU",
  "Resina",
  "Resina ABS-Like",
];

export const CORES = [
  "Preto",
  "Branco",
  "Cinza",
  "Cinza Escuro",
  "Vermelho",
  "Vermelho Escuro",
  "Azul",
  "Azul Marinho",
  "Azul Royal",
  "Azul Bebê",
  "Verde",
  "Verde Militar",
  "Verde Musgo",
  "Amarelo",
  "Amarelo Ouro",
  "Rosa",
  "Rosa Choque",
  "Roxo",
  "Lilás",
  "Laranja",
  "Bege",
  "Marrom",
  "Dourado",
  "Prata",
  "Cobre",
  "SILK Dourado",
  "SILK Prata",
  "SILK Cobre",
  "SILK Arco-íris",
  "Transparente",
  "Transparente Fumê",
  "Marmorizado Branco",
  "Marmorizado Preto",
  "Multicolorido",
];

// Fundos organizados por categoria
export const FUNDOS_IMAGEM: Record<string, string[]> = {
  "Fundos Simples": [
    "Fundo branco puro",
    "Fundo preto",
    "Fundo cinza neutro",
    "Fundo bege / creme",
    "Fundo transparente (PNG)",
  ],
  "Fundos Gradiente": [
    "Gradiente roxo / violeta",
    "Gradiente azul",
    "Gradiente rosa",
    "Gradiente laranja / dourado",
    "Gradiente verde",
    "Gradiente escuro (noir)",
  ],
  "Superfícies": [
    "Mesa de madeira clara",
    "Mesa de madeira escura / rústica",
    "Mesa de mármore branco",
    "Mesa de mármore preto",
    "Bancada de concreto",
    "Pedra natural / granito",
    "Superfície espelhada",
    "Tecido de linho / juta",
    "Tecido de veludo",
    "Papel kraft / papelão",
  ],
  "Ambientes Internos": [
    "Prateleira na parede",
    "Estante de livros decorada",
    "Escrivaninha de escritório",
    "Mesa de jantar / sala",
    "Quarto minimalista moderno",
    "Quarto de criança colorido",
    "Sala de estar aconchegante",
    "Cozinha moderna",
    "Banheiro clean",
    "Vitrine de loja",
    "Ambiente gamer com luzes RGB",
    "Setup nerd / geek",
  ],
  "Ambientes Externos": [
    "Jardim ao ar livre",
    "Varanda com plantas",
    "Mesa de café ao ar livre",
    "Parque / natureza verde",
    "Floresta",
    "Praia / areia",
  ],
  "Cenários Temáticos 3D": [
    "Cenário medieval / fantasia",
    "Cenário steampunk / industrial",
    "Cenário futurista / sci-fi",
    "Espaço sideral / fundo estrelado",
    "Laboratório / ciência",
    "Cenário de anime / mangá",
    "Mesa de RPG com dados e miniaturas",
    "Cenário de natal / inverno",
    "Cenário de halloween",
    "Cenário de natureza / floresta mágica",
  ],
};

// Estilos fotográficos
export const ESTILOS_FOTO = [
  "Produto centralizado (e-commerce padrão)",
  "Lifestyle (produto em uso real)",
  "Flat lay (foto de cima)",
  "Close-up / macro (detalhes da textura)",
  "3D Render realista",
  "Fotografia com luz natural suave",
  "Fotografia com luz de estúdio profissional",
  "Múltiplos ângulos na mesma foto",
  "Produto com mão / pessoa para escala",
  "Produto com elementos decorativos ao redor",
  "Cena completa (produto no ambiente)",
  "Minimalista (muito espaço vazio ao redor)",
];

export const TEMPLATES_PACOTE = {
  pequeno: { largura: 20, altura: 15, profundidade: 10 },
  medio: { largura: 25, altura: 20, profundidade: 15 },
  grande: { largura: 30, altura: 25, profundidade: 20 },
};

export interface TemplateProduto {
  emoji: string;
  nome: string;
  material: string;
  cor: string;
  tamanho: string;
  pesoGramas: number;
  categoria: string;
}

export const TEMPLATES_PRODUTO: TemplateProduto[] = [
  { emoji: "🐉", nome: "Dragão Articulado", material: "PLA", cor: "Preto", tamanho: "25cm", pesoGramas: 180, categoria: "Brinquedos" },
  { emoji: "🔑", nome: "Chaveiro Personalizado", material: "PLA", cor: "Preto", tamanho: "5cm", pesoGramas: 8, categoria: "Chaveiros" },
  { emoji: "🔷", nome: "Prateleira Hexagonal", material: "PLA", cor: "Branco", tamanho: "20cm", pesoGramas: 80, categoria: "Decoração" },
  { emoji: "🧙", nome: "Miniatura RPG / Fantasia", material: "Resina", cor: "Cinza", tamanho: "4cm", pesoGramas: 15, categoria: "Miniaturas" },
  { emoji: "🌿", nome: "Vaso Geométrico", material: "PLA", cor: "Branco", tamanho: "15cm", pesoGramas: 120, categoria: "Vasos" },
  { emoji: "💡", nome: "Luminária Decorativa", material: "PLA", cor: "Branco", tamanho: "20cm", pesoGramas: 150, categoria: "Luminárias" },
  { emoji: "📦", nome: "Organizador de Mesa", material: "PETG", cor: "Preto", tamanho: "15x10cm", pesoGramas: 200, categoria: "Organizadores" },
  { emoji: "📱", nome: "Suporte para Celular", material: "PETG", cor: "Preto", tamanho: "10cm", pesoGramas: 50, categoria: "Suportes" },
  { emoji: "🌸", nome: "Flor Decorativa 3D", material: "SILK PLA", cor: "Rosa", tamanho: "12cm", pesoGramas: 60, categoria: "Decoração" },
  { emoji: "🎮", nome: "Suporte para Controle", material: "PETG", cor: "Preto", tamanho: "18cm", pesoGramas: 130, categoria: "Games e Geek" },
  { emoji: "🐱", nome: "Escultura de Pet", material: "PLA", cor: "Bege", tamanho: "10cm", pesoGramas: 70, categoria: "Animais e Pets" },
  { emoji: "🍃", nome: "Suporte para Plantas", material: "PLA", cor: "Verde", tamanho: "12cm", pesoGramas: 90, categoria: "Jardim e Plantas" },
  { emoji: "🎭", nome: "Máscara Decorativa", material: "PLA", cor: "Dourado", tamanho: "22cm", pesoGramas: 110, categoria: "Decoração" },
  { emoji: "🚗", nome: "Peça Automotiva", material: "PETG", cor: "Preto", tamanho: "8cm", pesoGramas: 40, categoria: "Peças Automotivas" },
  { emoji: "🌙", nome: "Luminária Lua / Astro", material: "PLA", cor: "Branco", tamanho: "18cm", pesoGramas: 100, categoria: "Luminárias" },
  { emoji: "⚙️", nome: "Peça para Impressora 3D", material: "PETG", cor: "Preto", tamanho: "6cm", pesoGramas: 25, categoria: "Peças para Impressora 3D" },
];
