import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const image = formData.get("image") as File | null;
    const backgroundPrompt = formData.get("background_prompt") as string;

    if (!image) {
      return NextResponse.json({ error: "Imagem não enviada" }, { status: 400 });
    }

    const apiKey = process.env.STABILITY_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "STABILITY_API_KEY não configurada. Adicione no .env.local para trocar cenários com IA.\n" +
            "Crie uma conta grátis em platform.stability.ai",
        },
        { status: 400 }
      );
    }

    const stForm = new FormData();
    stForm.append("subject_image", image);
    stForm.append("background_prompt", backgroundPrompt);
    stForm.append("output_format", "png");

    const response = await fetch(
      "https://api.stability.ai/v2beta/stable-image/edit/replace-background-and-relight",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
        },
        body: stForm,
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      let msg = `Stability AI: ${response.status}`;
      try {
        msg = JSON.parse(errText).message || msg;
      } catch {/* keep default */}
      return NextResponse.json({ error: msg }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ image: `data:image/png;base64,${data.image}` });
  } catch (error) {
    console.error("Erro ao trocar cenário:", error);
    return NextResponse.json({ error: "Erro ao processar imagem" }, { status: 500 });
  }
}
