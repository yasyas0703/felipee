import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { nome, cor, fundo, estiloFoto, instrucao, perfilLoja } = await req.json();

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Crie 5 prompts detalhados em inglês para gerar imagens de produto de impressão 3D para marketplace.

Produto: ${nome}
Cor: ${cor}
Fundo / Cenário: ${fundo || "pure white background"}
Estilo fotográfico: ${estiloFoto || "professional product photography"}
${perfilLoja?.diferenciais ? `Diferenciais da loja: ${perfilLoja.diferenciais}` : ""}
${instrucao ? `\nINSTRUÇÃO ESPECIAL (aplique em todos): ${instrucao}` : ""}

Cada prompt deve gerar uma foto diferente:
1. Foto principal — aplicar exatamente o fundo/cenário escolhido, produto em destaque
2. Foto lifestyle — produto em cenário de uso real, contexto natural
3. Foto detalhe — close-up macro mostrando qualidade, textura e acabamento do material 3D
4. Foto escala — produto com referência de tamanho (mão humana, moeda, ou objeto cotidiano)
5. Foto embalagem — produto bem embalado, pronto para envio / presente

Retorne APENAS um JSON válido (sem markdown) com:
{
  "prompts": ["prompt1", "prompt2", "prompt3", "prompt4", "prompt5"],
  "dicas": "dica prática de como fotografar este produto no estilo escolhido"
}

REGRAS para cada prompt:
- Escreva em inglês fluente e detalhado
- Inclua: descrição do produto, "3D printed", cor, material look, iluminação, ângulo, fundo
- Termine com: "professional product photography, 4K, sharp focus, marketplace photo"
- Aplique o estilo fotográfico "${estiloFoto}" onde fizer sentido
- Aplique o cenário/fundo "${fundo}" especialmente na foto principal
${instrucao ? `- Siga as instruções especiais: ${instrucao}` : ""}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Falha ao gerar prompts" }, { status: 500 });
    }

    const generated = JSON.parse(jsonMatch[0]);
    return NextResponse.json(generated);
  } catch (error) {
    console.error("Erro ao gerar prompts de imagem:", error);
    return NextResponse.json(
      { error: "Erro ao gerar prompts de imagem" },
      { status: 500 }
    );
  }
}
