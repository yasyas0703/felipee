import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const { prompt } = await req.json();

  // Tenta com Gemini primeiro
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-preview-image-generation",
    });

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      // @ts-expect-error - responseModalities é suportado mas não tipado ainda
      generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
    });

    const parts = result.response.candidates?.[0]?.content?.parts ?? [];

    // Procura a parte de imagem na resposta
    for (const part of parts) {
      if (part.inlineData?.mimeType?.startsWith("image/")) {
        const mimeType = part.inlineData.mimeType;
        const base64 = part.inlineData.data;
        return NextResponse.json({ image: `data:${mimeType};base64,${base64}` });
      }
    }
  } catch (error) {
    console.error("Gemini image generation não disponível, tentando Stability AI:", error);
  }

  // Fallback para Stability AI
  const stabilityKey = process.env.STABILITY_API_KEY;
  if (stabilityKey) {
    try {
      const formData = new FormData();
      formData.append("prompt", prompt);
      formData.append("output_format", "png");
      formData.append("aspect_ratio", "1:1");

      const res = await fetch(
        "https://api.stability.ai/v2beta/stable-image/generate/core",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${stabilityKey}`, Accept: "application/json" },
          body: formData,
        }
      );

      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ image: `data:image/png;base64,${data.image}` });
      }
    } catch (error) {
      console.error("Erro ao gerar imagem com Stability AI:", error);
    }
  }

  return NextResponse.json(
    {
      error:
        "Geração de imagem não disponível. " +
        "Configure STABILITY_API_KEY no .env.local (stability.ai — plano gratuito disponível).",
    },
    { status: 400 }
  );
}
