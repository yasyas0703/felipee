import { supabase } from "./supabase";

export interface GeneratedContent {
  titulo_shopee: string;
  titulo_ml: string;
  descricao: string;
  tags: string[];
}

export interface ImagePrompts {
  prompts: string[];
  dicas: string;
}

export interface PerfilLoja {
  nomeLoja: string;
  diferenciais: string;
  tomVoz: "descontraido" | "profissional" | "animado";
  palavrasChave: string;
}

export interface ProdutoHistorico {
  id: string;
  timestamp: number;
  nome: string;
  material: string;
  cor: string;
  tamanho: string;
  pesoGramas: number;
  categoria: string;
  templatePacote: "pequeno" | "medio" | "grande";
  fundoImagem: string;
  estiloFoto: string;
  preco: { custoMaterial: number; precoVenda: number; lucro: number; pesoKg: number } | null;
  conteudo: GeneratedContent | null;
  imagePrompts: ImagePrompts | null;
}

// ── Produtos ──────────────────────────────────────────────────

export async function salvarProduto(
  produto: Omit<ProdutoHistorico, "id" | "timestamp">
): Promise<ProdutoHistorico | null> {
  const row = {
    nome: produto.nome,
    material: produto.material,
    cor: produto.cor,
    tamanho: produto.tamanho,
    peso_gramas: produto.pesoGramas,
    categoria: produto.categoria,
    template_pacote: produto.templatePacote,
    fundo_imagem: produto.fundoImagem,
    estilo_foto: produto.estiloFoto,
    preco: produto.preco,
    conteudo: produto.conteudo,
    image_prompts: produto.imagePrompts,
  };

  const { data, error } = await supabase
    .from("produtos")
    .insert(row)
    .select()
    .single();

  if (error) {
    console.error("Erro ao salvar produto:", error.message);
    return null;
  }

  return dbRowToProduto(data);
}

export async function getHistorico(): Promise<ProdutoHistorico[]> {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(40);

  if (error) {
    console.error("Erro ao buscar histórico:", error.message);
    return [];
  }

  return (data ?? []).map(dbRowToProduto);
}

export async function removerProduto(id: string): Promise<void> {
  const { error } = await supabase.from("produtos").delete().eq("id", id);
  if (error) console.error("Erro ao remover produto:", error.message);
}

// ── Perfil da Loja ────────────────────────────────────────────

export async function salvarPerfil(perfil: PerfilLoja): Promise<void> {
  // Sempre usa upsert na linha de id fixo '1' para ter um único perfil
  const { error } = await supabase.from("perfil_loja").upsert(
    {
      id: "00000000-0000-0000-0000-000000000001",
      nome_loja: perfil.nomeLoja,
      diferenciais: perfil.diferenciais,
      tom_voz: perfil.tomVoz,
      palavras_chave: perfil.palavrasChave,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (error) console.error("Erro ao salvar perfil:", error.message);
}

export async function getPerfil(): Promise<PerfilLoja | null> {
  const { data, error } = await supabase
    .from("perfil_loja")
    .select("*")
    .eq("id", "00000000-0000-0000-0000-000000000001")
    .maybeSingle();

  if (error) {
    console.error("Erro ao buscar perfil:", error.message);
    return null;
  }

  if (!data) return null;

  return {
    nomeLoja: data.nome_loja ?? "",
    diferenciais: data.diferenciais ?? "",
    tomVoz: (data.tom_voz as PerfilLoja["tomVoz"]) ?? "descontraido",
    palavrasChave: data.palavras_chave ?? "",
  };
}

// ── Helpers ───────────────────────────────────────────────────

function dbRowToProduto(row: Record<string, unknown>): ProdutoHistorico {
  return {
    id: row.id as string,
    timestamp: new Date(row.created_at as string).getTime(),
    nome: row.nome as string,
    material: (row.material as string) ?? "PLA",
    cor: (row.cor as string) ?? "Preto",
    tamanho: (row.tamanho as string) ?? "",
    pesoGramas: (row.peso_gramas as number) ?? 0,
    categoria: (row.categoria as string) ?? "Decoração",
    templatePacote: ((row.template_pacote as string) ?? "medio") as ProdutoHistorico["templatePacote"],
    fundoImagem: (row.fundo_imagem as string) ?? "",
    estiloFoto: (row.estilo_foto as string) ?? "",
    preco: (row.preco as ProdutoHistorico["preco"]) ?? null,
    conteudo: (row.conteudo as GeneratedContent) ?? null,
    imagePrompts: (row.image_prompts as ImagePrompts) ?? null,
  };
}

export function formatarData(timestamp: number): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}
