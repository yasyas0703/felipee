import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Aumentar limite de timeout para imagens grandes
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { base64, mimeType } = await req.json();

    if (!base64) {
      return NextResponse.json({ error: "Imagem não enviada" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Você é um especialista em produtos de impressão 3D vendidos no Brasil (Shopee, Mercado Livre).

Analise esta imagem de um produto 3D e retorne APENAS um JSON válido (sem markdown, sem \`\`\`) com:

{
  "nome": "nome comercial do produto para marketplace (curto, 2-5 palavras)",
  "descricao_produto": "o que é esse produto em 1-2 frases",
  "cor": "cor principal do produto (ex: Preto, Branco, Azul, etc)",
  "material_aparente": "PLA ou PETG ou Resina ou TPU (baseado na aparência)",
  "categoria": "uma destas: Decoração, Brinquedos, Utilidades, Organizadores, Miniaturas, Chaveiros, Vasos, Luminárias, Suportes, Games e Geek, Anime e Mangá, Animais e Pets, Outros",
  "caracteristicas": ["lista", "de", "características", "visíveis"],
  "prompts_imagem": {
    "fundo_branco": "prompt em inglês para foto profissional fundo branco deste produto específico",
    "lifestyle": "prompt em inglês mostrando este produto em uso real no ambiente certo",
    "detalhe": "prompt em inglês de close-up mostrando a qualidade e textura 3D",
    "escala": "prompt em inglês mostrando o produto com referência de tamanho (mão humana)",
    "cenario": "prompt em inglês com o melhor cenário para este tipo de produto específico"
  }
}

IMPORTANTE: Os prompts de imagem devem ser específicos para ESTE produto.
Retorne APENAS o JSON, nada mais.`;

    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: base64,
        },
      },
    ]);

    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      return NextResponse.json(
        { error: "IA não retornou JSON válido. Tente com outra imagem." },
        { status: 500 }
      );
    }

    const analysis = JSON.parse(jsonMatch[0]);
    return NextResponse.json(analysis);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : "";
    console.error("Erro ao analisar imagem:", msg, stack);
    return NextResponse.json(
      { error: `Falha na análise: ${msg}` },
      { status: 500 }
    );
  }
}
