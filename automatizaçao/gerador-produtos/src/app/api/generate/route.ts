import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { nome, material, cor, tamanho, categoria, instrucao, perfilLoja } = await req.json();

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Você é um especialista em SEO para marketplaces brasileiros (Shopee e Mercado Livre).

Gere para o seguinte produto de impressão 3D:
- Produto: ${nome}
- Material: ${material}
- Cor: ${cor}
- Tamanho: ${tamanho}
- Categoria: ${categoria}
${perfilLoja ? `
CONTEXTO DA LOJA (incorpore naturalmente no texto):
- Nome da loja: ${perfilLoja.nomeLoja || "não informado"}
- Diferenciais: ${perfilLoja.diferenciais || "não informado"}
- Tom de voz: ${perfilLoja.tomVoz === "descontraido" ? "informal e próximo, use emojis" : perfilLoja.tomVoz === "animado" ? "muito entusiasmado, use bastante exclamação e destaque" : "profissional e técnico"}
- Palavras-chave sempre incluir: ${perfilLoja.palavrasChave || "impressão 3D"}
` : ""}
${instrucao ? `\nINSTRUÇÃO ESPECIAL (siga obrigatoriamente): ${instrucao}` : ""}

Retorne APENAS um JSON válido (sem markdown, sem \`\`\`) com esta estrutura:
{
  "titulo_shopee": "título otimizado para Shopee (máx 120 chars, com palavras-chave)",
  "titulo_ml": "título otimizado para Mercado Livre (máx 60 chars)",
  "descricao": "descrição completa com emojis, bullets e SEO (máx 2000 chars)",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8"]
}

REGRAS:
- Títulos com palavras-chave relevantes para busca
- Descrição: características, material, tamanho, benefícios, diferenciais da loja
- Use emojis na descrição (✅ ⭐ 📦 🎨)
- Tags relevantes para busca
- Tudo em português do Brasil
${instrucao ? "- Siga rigorosamente a instrução especial" : ""}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Falha ao gerar conteúdo" }, { status: 500 });
    }

    const generated = JSON.parse(jsonMatch[0]);
    return NextResponse.json(generated);
  } catch (error) {
    console.error("Erro ao gerar conteúdo:", error);
    return NextResponse.json(
      { error: "Erro ao gerar conteúdo com IA" },
      { status: 500 }
    );
  }
}
