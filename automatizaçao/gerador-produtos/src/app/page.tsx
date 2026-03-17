"use client";

import { useState, useEffect, useRef } from "react";
import {
  CATEGORIAS,
  MATERIAIS,
  CORES,
  FUNDOS_IMAGEM,
  ESTILOS_FOTO,
  TEMPLATES_PACOTE,
  TEMPLATES_PRODUTO,
} from "@/lib/types";
import type { PriceCalculation } from "@/lib/types";
import {
  salvarProduto,
  getHistorico,
  getPerfil,
} from "@/lib/storage";
import type { PerfilLoja, ProdutoHistorico, GeneratedContent, ImagePrompts } from "@/lib/storage";
import PerfilModal from "@/components/PerfilModal";
import HistoricoPanel from "@/components/HistoricoPanel";

// Cores disponíveis para seleção em lote
const CORES_LOTE = CORES.slice(0, 20);


export default function Home() {
  // ── Form state ──
  const [nome, setNome] = useState("");
  const [material, setMaterial] = useState("PLA");
  const [cor, setCor] = useState("Preto");
  const [tamanho, setTamanho] = useState("");
  const [pesoGramas, setPesoGramas] = useState<number>(0);
  const [categoria, setCategoria] = useState("Decoração");
  const [templatePacote, setTemplatePacote] = useState<"pequeno" | "medio" | "grande">("medio");

  // ── Image config ──
  const [fundoImagem, setFundoImagem] = useState("Fundo branco puro");
  const [estiloFoto, setEstiloFoto] = useState("Produto centralizado (e-commerce padrão)");
  const [instrucaoImagem, setInstrucaoImagem] = useState("");
  const [instrucaoConteudo, setInstrucaoConteudo] = useState("");

  // ── Results ──
  const [preco, setPreco] = useState<PriceCalculation | null>(null);
  const [conteudo, setConteudo] = useState<GeneratedContent | null>(null);
  const [imagePrompts, setImagePrompts] = useState<ImagePrompts | null>(null);

  // ── Loading ──
  const [loadingConteudo, setLoadingConteudo] = useState(false);
  const [loadingImagens, setLoadingImagens] = useState(false);
  const [stepConteudo, setStepConteudo] = useState("");
  const [stepImagens, setStepImagens] = useState("");
  const [copied, setCopied] = useState("");

  // ── Variações em lote ──
  const [modoLote, setModoLote] = useState(false);
  const [coresSelecionadas, setCoresSelecionadas] = useState<string[]>([]);
  const [loadingLote, setLoadingLote] = useState(false);
  const [progressoLote, setProgressoLote] = useState({ atual: 0, total: 0, cor: "" });
  const [variacoesResults, setVariacoesResults] = useState<Map<string, { conteudo: GeneratedContent; preco: PriceCalculation }>>(new Map());
  const [tabVariacao, setTabVariacao] = useState("");

  // ── Geração de imagem real ──
  const [gerandoImgReal, setGerandoImgReal] = useState<number | null>(null);
  const [imagensReais, setImagensReais] = useState<Map<number, string>>(new Map());

  // ── Análise de imagem (Gemini Vision) ──
  const [loadingAnalise, setLoadingAnalise] = useState(false);
  const [imagemAnalisada, setImagemAnalisada] = useState<string | null>(null); // base64 preview
  const [analise, setAnalise] = useState<{
    nome: string;
    descricao_produto: string;
    cor: string;
    material_aparente: string;
    categoria: string;
    caracteristicas: string[];
    prompts_imagem: Record<string, string>;
  } | null>(null);

  // ── Modais e perfil ──
  const [showPerfil, setShowPerfil] = useState(false);
  const [showHistorico, setShowHistorico] = useState(false);
  const [perfilLoja, setPerfilLoja] = useState<PerfilLoja | null>(null);
  const [historico, setHistorico] = useState<ProdutoHistorico[]>([]);

  // ── Preço automático (calculado ao digitar o peso) ──
  const [precoAuto, setPrecoAuto] = useState<PriceCalculation | null>(null);

  // ── Carregar dados salvos ao iniciar ──
  useEffect(() => {
    getPerfil().then(setPerfilLoja);
    getHistorico().then(setHistorico);
  }, []);

  // ── Auto calcular preço quando peso muda ──
  useEffect(() => {
    if (!pesoGramas || pesoGramas <= 0) { setPrecoAuto(null); return; }
    const t = setTimeout(() => {
      fetch("/api/price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pesoGramas }),
      })
        .then((r) => r.json())
        .then(setPrecoAuto)
        .catch(() => null);
    }, 500);
    return () => clearTimeout(t);
  }, [pesoGramas]);

  const dimensoes = TEMPLATES_PACOTE[templatePacote];
  const isLoading = loadingConteudo || loadingImagens || loadingLote;

  // ── Handlers ──

  const calcularPreco = async (): Promise<PriceCalculation> => {
    const res = await fetch("/api/price", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pesoGramas }),
    });
    return await res.json();
  };

  const validateBasic = () => {
    if (!nome || !tamanho || !pesoGramas) {
      alert("Preencha pelo menos: Nome, Tamanho e Peso");
      return false;
    }
    return true;
  };

  const handleGerarConteudo = async () => {
    if (!validateBasic()) return;

    setLoadingConteudo(true);
    setConteudo(null);
    setPreco(null);

    try {
      setStepConteudo("Calculando preço...");
      const precoResult = await calcularPreco();
      setPreco(precoResult);

      setStepConteudo("Gerando título e descrição com IA...");
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, material, cor, tamanho, categoria, instrucao: instrucaoConteudo, perfilLoja }),
      });
      const conteudoResult = await res.json();
      setConteudo(conteudoResult);

      setStepConteudo("Pronto!");
      // Salvar no histórico (não bloqueia se falhar)
      salvarProduto({ nome, material, cor, tamanho, pesoGramas, categoria, templatePacote, fundoImagem, estiloFoto, preco: precoResult, conteudo: conteudoResult, imagePrompts })
        .then(() => getHistorico().then(setHistorico))
        .catch(console.error);
    } catch (error) {
      console.error(error);
      setStepConteudo("Erro ao gerar conteúdo");
    } finally {
      setLoadingConteudo(false);
    }
  };

  const handleGerarImagens = async () => {
    if (!nome) { alert("Preencha o nome do produto"); return; }

    setLoadingImagens(true);
    setImagePrompts(null);
    setImagensReais(new Map());

    try {
      setStepImagens("Gerando prompts de imagem com IA...");
      const res = await fetch("/api/images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, cor, fundo: fundoImagem, estiloFoto, instrucao: instrucaoImagem, perfilLoja }),
      });
      const imageResult = await res.json();
      setImagePrompts(imageResult);

      setStepImagens("Pronto!");
      // Salvar no histórico (não bloqueia se falhar)
      salvarProduto({ nome, material, cor, tamanho, pesoGramas, categoria, templatePacote, fundoImagem, estiloFoto, preco, conteudo, imagePrompts: imageResult })
        .then(() => getHistorico().then(setHistorico))
        .catch(console.error);
    } catch (error) {
      console.error(error);
      setStepImagens("Erro ao gerar prompts");
    } finally {
      setLoadingImagens(false);
    }
  };

  const handleGerarImagemReal = async (index: number, prompt: string) => {
    setGerandoImgReal(index);
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      setImagensReais((prev) => new Map(prev).set(index, data.image));
    } catch {
      alert("Erro ao gerar imagem");
    } finally {
      setGerandoImgReal(null);
    }
  };

  // Gerar em lote (múltiplas cores)
  const handleGerarLote = async () => {
    if (!validateBasic()) return;
    if (coresSelecionadas.length === 0) { alert("Selecione pelo menos uma cor"); return; }

    setLoadingLote(true);
    setVariacoesResults(new Map());
    const novasMapa = new Map<string, { conteudo: GeneratedContent; preco: PriceCalculation }>();

    for (let i = 0; i < coresSelecionadas.length; i++) {
      const corAtual = coresSelecionadas[i];
      setProgressoLote({ atual: i + 1, total: coresSelecionadas.length, cor: corAtual });

      try {
        const [precoRes, conteudoRes] = await Promise.all([
          fetch("/api/price", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pesoGramas }),
          }).then((r) => r.json()),
          fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, material, cor: corAtual, tamanho, categoria, instrucao: instrucaoConteudo, perfilLoja }),
          }).then((r) => r.json()),
        ]);

        novasMapa.set(corAtual, { conteudo: conteudoRes, preco: precoRes });
        setVariacoesResults(new Map(novasMapa));

        // Salvar cada variação (não bloqueia se falhar)
        salvarProduto({ nome, material, cor: corAtual, tamanho, pesoGramas, categoria, templatePacote, fundoImagem, estiloFoto, preco: precoRes, conteudo: conteudoRes, imagePrompts: null }).catch(console.error);
      } catch (e) {
        console.error(`Erro na cor ${corAtual}:`, e);
      }
    }

    setTabVariacao(coresSelecionadas[0]);
    getHistorico().then(setHistorico);
    setLoadingLote(false);
    setProgressoLote({ atual: 0, total: 0, cor: "" });
  };

  const handleCarregarTemplate = (template: typeof TEMPLATES_PRODUTO[0]) => {
    setNome(template.nome);
    setMaterial(template.material);
    setCor(template.cor);
    setTamanho(template.tamanho);
    setPesoGramas(template.pesoGramas);
    setCategoria(template.categoria);
    setConteudo(null);
    setPreco(null);
    setImagePrompts(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCarregarHistorico = (produto: ProdutoHistorico) => {
    setNome(produto.nome);
    setMaterial(produto.material);
    setCor(produto.cor);
    setTamanho(produto.tamanho);
    setPesoGramas(produto.pesoGramas);
    setCategoria(produto.categoria);
    setTemplatePacote(produto.templatePacote);
    setFundoImagem(produto.fundoImagem);
    setEstiloFoto(produto.estiloFoto);
    setPreco(produto.preco);
    setConteudo(produto.conteudo);
    setImagePrompts(produto.imagePrompts);
  };

  // Analisar imagem com Gemini Vision
  const handleAnalisarImagem = (file: File) => {
    setLoadingAnalise(true);
    setAnalise(null);

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      setImagemAnalisada(dataUrl);
      const base64 = dataUrl.split(",")[1];
      const mimeType = file.type || "image/jpeg";

      try {
        const res = await fetch("/api/analyze-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ base64, mimeType }),
        });
        const data = await res.json();

        if (data.error) {
          alert("Erro ao analisar: " + data.error);
          return;
        }

        setAnalise(data);

        // Auto-preencher o formulário com o que a IA identificou
        if (data.nome) setNome(data.nome);
        if (data.cor) setCor(data.cor);
        if (data.categoria) setCategoria(data.categoria);
        if (data.material_aparente) setMaterial(data.material_aparente);
      } catch {
        alert("Erro ao enviar imagem para análise");
      } finally {
        setLoadingAnalise(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  const toggleCorLote = (c: string) => {
    setCoresSelecionadas((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  // ── RENDER ──
  return (
    <div className="space-y-5">

      {/* ── BARRA TOPO: Perfil + Histórico ── */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {perfilLoja?.nomeLoja ? (
            <span className="text-sm text-zinc-400">
              Loja: <span className="text-violet-300 font-medium">{perfilLoja.nomeLoja}</span>
            </span>
          ) : (
            <span className="text-sm text-zinc-500">Configure o perfil da loja para melhores resultados</span>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowHistorico(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 hover:border-zinc-600 text-sm text-zinc-300 transition-all"
          >
            <span>📋</span>
            Histórico
            {historico.length > 0 && (
              <span className="bg-violet-600 text-white text-xs px-1.5 py-0.5 rounded-full leading-none">{historico.length}</span>
            )}
          </button>
          <button
            onClick={() => setShowPerfil(true)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm transition-all ${
              perfilLoja
                ? "bg-violet-600/10 border-violet-500/40 text-violet-300 hover:border-violet-500"
                : "bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-zinc-600"
            }`}
          >
            <span>🏪</span>
            {perfilLoja ? "Editar Perfil" : "Configurar Loja"}
          </button>
        </div>
      </div>

      {/* ── ANÁLISE DE IMAGEM COM IA ── */}
      <div className="bg-zinc-900 rounded-xl border border-zinc-700 overflow-hidden">
        <div className="p-4 border-b border-zinc-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0">✨</div>
          <div>
            <h2 className="font-bold text-base">Analisar Produto com IA</h2>
            <p className="text-xs text-zinc-400">Faça upload de uma foto e a IA identifica o produto e gera os prompts de imagem automaticamente</p>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Upload */}
          <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-zinc-700 hover:border-rose-500/50 rounded-xl p-6 cursor-pointer transition-all group">
            <span className="text-3xl group-hover:scale-110 transition-transform">📸</span>
            <span className="text-sm text-zinc-400 group-hover:text-zinc-300">Clique para enviar a foto do produto</span>
            <span className="text-xs text-zinc-600">Foto do MakeWorld, render, foto tirada por você...</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleAnalisarImagem(file);
              }}
            />
          </label>

          {/* Loading */}
          {loadingAnalise && (
            <div className="flex items-center gap-3 text-zinc-400 text-sm">
              <span className="animate-spin-slow text-xl inline-block">⚙</span>
              Gemini Vision analisando o produto...
            </div>
          )}

          {/* Resultado da análise */}
          {analise && imagemAnalisada && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Imagem + info */}
              <div className="space-y-3">
                <img src={imagemAnalisada} alt="Produto analisado" className="rounded-xl w-full max-h-48 object-contain bg-zinc-800" />
                <div className="bg-zinc-800 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 w-20">Produto:</span>
                    <span className="text-sm font-semibold text-white">{analise.nome}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 w-20">Cor:</span>
                    <span className="text-sm text-zinc-300">{analise.cor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 w-20">Material:</span>
                    <span className="text-sm text-zinc-300">{analise.material_aparente}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 w-20">Categoria:</span>
                    <span className="text-sm text-zinc-300">{analise.categoria}</span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-2 italic">"{analise.descricao_produto}"</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {analise.caracteristicas?.map((c, i) => (
                      <span key={i} className="text-xs bg-rose-500/10 text-rose-300 border border-rose-500/20 px-2 py-0.5 rounded-full">{c}</span>
                    ))}
                  </div>
                  <p className="text-xs text-emerald-400 mt-2">✓ Formulário preenchido automaticamente</p>
                </div>
              </div>

              {/* Prompts gerados */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Prompts gerados para este produto:</p>
                {Object.entries(analise.prompts_imagem).map(([tipo, prompt]) => {
                  const labels: Record<string, string> = {
                    fundo_branco: "Fundo Branco",
                    lifestyle: "Lifestyle",
                    detalhe: "Detalhe",
                    escala: "Escala",
                    cenario: "Cenário Ideal",
                  };
                  return (
                    <div key={tipo} className="bg-zinc-800 rounded-lg p-2.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-zinc-400">{labels[tipo] || tipo}</span>
                        <button
                          onClick={() => copyToClipboard(prompt, `analise-${tipo}`)}
                          className="text-xs text-rose-400 hover:text-rose-300"
                        >
                          {copied === `analise-${tipo}` ? "✓" : "Copiar"}
                        </button>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">{prompt}</p>
                    </div>
                  );
                })}

                <button
                  onClick={() => {
                    const allPrompts = Object.entries(analise.prompts_imagem)
                      .map(([tipo, p]) => `[${tipo}]\n${p}`)
                      .join("\n\n");
                    copyToClipboard(allPrompts, "analise-all");
                  }}
                  className="w-full text-xs py-2 border border-zinc-600 hover:border-rose-500/50 rounded-lg text-zinc-400 hover:text-white transition-colors"
                >
                  {copied === "analise-all" ? "✓ Copiado!" : "Copiar todos os prompts"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── TEMPLATES RÁPIDOS ── */}
      <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
        <p className="text-xs text-zinc-500 mb-3 font-medium uppercase tracking-wide">Templates rápidos — clique para preencher</p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {TEMPLATES_PRODUTO.map((t) => (
            <button
              key={t.nome}
              onClick={() => handleCarregarTemplate(t)}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-violet-500/50 rounded-lg text-sm text-zinc-300 transition-all whitespace-nowrap"
            >
              <span>{t.emoji}</span>
              <span>{t.nome}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── SEÇÃO 1: INFORMAÇÕES DO PRODUTO ── */}
      <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
        <h2 className="text-lg font-bold mb-5 flex items-center gap-2">
          <span className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-sm font-bold">1</span>
          Informações do Produto
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-sm text-zinc-400 mb-1">Nome do produto *</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Dragão Articulado Flexível, Prateleira Hexagonal..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Material</label>
            <select value={material} onChange={(e) => setMaterial(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-violet-500 transition-colors">
              {MATERIAIS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Cor principal</label>
            <select value={cor} onChange={(e) => setCor(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-violet-500 transition-colors">
              {CORES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Tamanho *</label>
            <input
              type="text"
              value={tamanho}
              onChange={(e) => setTamanho(e.target.value)}
              placeholder="Ex: 20cm, 15x10cm"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Peso (gramas) *</label>
            <input
              type="number"
              value={pesoGramas || ""}
              onChange={(e) => setPesoGramas(Number(e.target.value))}
              placeholder="Ex: 120"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
            {/* Preço automático — aparece ao digitar o peso */}
            {precoAuto && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div className="bg-zinc-800 rounded-lg p-2 text-center border border-zinc-700">
                  <div className="text-xs text-zinc-500">Custo</div>
                  <div className="text-sm font-bold text-red-400">R$ {precoAuto.custoMaterial.toFixed(2)}</div>
                </div>
                <div className="bg-zinc-800 rounded-lg p-2 text-center border border-emerald-800/50">
                  <div className="text-xs text-zinc-500">Venda</div>
                  <div className="text-sm font-bold text-green-400">R$ {precoAuto.precoVenda.toFixed(2)}</div>
                </div>
                <div className="bg-zinc-800 rounded-lg p-2 text-center border border-zinc-700">
                  <div className="text-xs text-zinc-500">Lucro</div>
                  <div className="text-sm font-bold text-violet-400">R$ {precoAuto.lucro.toFixed(2)}</div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Categoria</label>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-violet-500 transition-colors">
              {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-2">Tamanho do Pacote</label>
            <div className="grid grid-cols-3 gap-2">
              {(["pequeno", "medio", "grande"] as const).map((t) => {
                const d = TEMPLATES_PACOTE[t];
                return (
                  <button
                    key={t}
                    onClick={() => setTemplatePacote(t)}
                    className={`p-2.5 rounded-lg border text-center transition-all ${templatePacote === t ? "border-violet-500 bg-violet-500/10 text-violet-300" : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600"}`}
                  >
                    <div className="text-sm font-medium capitalize">{t}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{d.largura}x{d.altura}x{d.profundidade}cm</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── SEÇÃO 2: GERAR TÍTULO E DESCRIÇÃO ── */}
      <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center text-sm font-bold">2</span>
          Gerar Título e Descrição
        </h2>

        <div className="mb-4">
          <label className="block text-sm text-zinc-400 mb-1">
            Instrução extra para a IA
            <span className="text-zinc-600 ml-1 text-xs">(opcional)</span>
          </label>
          <textarea
            value={instrucaoConteudo}
            onChange={(e) => setInstrucaoConteudo(e.target.value)}
            placeholder="Ex: Enfatize que é articulado e flexível. Coloque mais emojis. Mencione presente ideal. Use linguagem descontraída..."
            rows={2}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors text-sm resize-none"
          />
        </div>

        <button
          onClick={handleGerarConteudo}
          disabled={isLoading}
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-3 text-base"
        >
          {loadingConteudo ? (
            <><span className="animate-spin-slow inline-block text-xl">⚙</span>{stepConteudo}</>
          ) : (
            <><span>📝</span>Gerar Título e Descrição</>
          )}
        </button>
      </div>

      {/* ── SEÇÃO 3: GERAR IMAGENS ── */}
      <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <span className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-sm font-bold">3</span>
          Gerar Prompts de Imagem
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-zinc-400 mb-1">Fundo / Cenário</label>
            <select
              value={fundoImagem}
              onChange={(e) => setFundoImagem(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            >
              {Object.entries(FUNDOS_IMAGEM).map(([cat, opcoes]) => (
                <optgroup key={cat} label={`── ${cat} ──`}>
                  {opcoes.map((opcao) => <option key={opcao} value={opcao}>{opcao}</option>)}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Cor do Produto nos Prompts</label>
            <select
              value={cor}
              onChange={(e) => setCor(e.target.value)}
              className="w-full bg-zinc-800 border border-indigo-700/50 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition-colors"
            >
              {CORES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <p className="text-xs text-zinc-600 mt-1">Cor usada para descrever o produto nos prompts de imagem</p>
          </div>
        </div>

        <div>
          <label className="block text-sm text-zinc-400 mb-2">Estilo Fotográfico</label>
          <div className="flex flex-wrap gap-1.5">
            {ESTILOS_FOTO.map((estilo) => (
              <button
                key={estilo}
                onClick={() => setEstiloFoto(estilo)}
                className={`text-xs px-2.5 py-1.5 rounded-full border transition-all ${estiloFoto === estilo ? "border-indigo-500 bg-indigo-500/20 text-indigo-300" : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-500"}`}
              >
                {estilo}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-zinc-400 mb-1">
            Instrução extra para as Imagens
            <span className="text-zinc-600 ml-1 text-xs">(opcional)</span>
          </label>
          <textarea
            value={instrucaoImagem}
            onChange={(e) => setInstrucaoImagem(e.target.value)}
            placeholder="Ex: Mostre o produto pendurado na parede com plantas ao redor. Luz quente e aconchegante. Em mão feminina para escala..."
            rows={2}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors text-sm resize-none"
          />
        </div>

        <button
          onClick={handleGerarImagens}
          disabled={isLoading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-3 text-base"
        >
          {loadingImagens ? (
            <><span className="animate-spin-slow inline-block text-xl">⚙</span>{stepImagens}</>
          ) : (
            <><span>🖼️</span>Gerar Prompts de Imagem</>
          )}
        </button>
      </div>

      {/* ── SEÇÃO 4: VARIAÇÕES EM LOTE ── */}
      <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <span className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-sm font-bold">4</span>
            Variações de Cor em Lote
          </h2>
          <button
            onClick={() => setModoLote((v) => !v)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${modoLote ? "border-emerald-500 bg-emerald-500/10 text-emerald-300" : "border-zinc-700 text-zinc-500 hover:border-zinc-600"}`}
          >
            {modoLote ? "Ativado" : "Ativar"}
          </button>
        </div>
        <p className="text-xs text-zinc-500 mb-4">Gere título e descrição para múltiplas cores do mesmo produto de uma vez</p>

        {modoLote && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-2">
                Selecione as cores disponíveis
                <span className="ml-2 text-zinc-600">({coresSelecionadas.length} selecionadas)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {CORES_LOTE.map((c) => (
                  <button
                    key={c}
                    onClick={() => toggleCorLote(c)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      coresSelecionadas.includes(c)
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                        : "border-zinc-700 bg-zinc-800 text-zinc-400 hover:border-zinc-600"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {loadingLote && progressoLote.total > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Gerando: <span className="text-emerald-400">{progressoLote.cor}</span></span>
                  <span>{progressoLote.atual}/{progressoLote.total}</span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${(progressoLote.atual / progressoLote.total) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={handleGerarLote}
              disabled={isLoading || coresSelecionadas.length === 0}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white font-bold py-3 rounded-xl transition-all text-sm"
            >
              {loadingLote ? "Gerando variações..." : `Gerar para ${coresSelecionadas.length} cor(es) selecionada(s)`}
            </button>

            {/* Resultados do lote */}
            {variacoesResults.size > 0 && (
              <div className="mt-4">
                <div className="flex flex-wrap gap-2 mb-3">
                  {Array.from(variacoesResults.keys()).map((c) => (
                    <button
                      key={c}
                      onClick={() => setTabVariacao(c)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all ${tabVariacao === c ? "border-emerald-500 bg-emerald-500/20 text-emerald-300" : "border-zinc-700 text-zinc-400 hover:border-zinc-600"}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                {tabVariacao && variacoesResults.has(tabVariacao) && (() => {
                  const v = variacoesResults.get(tabVariacao)!;
                  return (
                    <div className="bg-zinc-800 rounded-xl p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-sm">{nome} — {tabVariacao}</span>
                        <span className="text-green-400 text-sm font-bold">R$ {v.preco.precoVenda.toFixed(2)}</span>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-xs text-zinc-500">Título Shopee</span>
                          <button onClick={() => copyToClipboard(v.conteudo.titulo_shopee, `lote-shopee-${tabVariacao}`)} className="text-xs text-violet-400">{copied === `lote-shopee-${tabVariacao}` ? "✓" : "Copiar"}</button>
                        </div>
                        <div className="text-sm bg-zinc-700 rounded-lg px-3 py-2">{v.conteudo.titulo_shopee}</div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-xs text-zinc-500">Título ML</span>
                          <button onClick={() => copyToClipboard(v.conteudo.titulo_ml, `lote-ml-${tabVariacao}`)} className="text-xs text-violet-400">{copied === `lote-ml-${tabVariacao}` ? "✓" : "Copiar"}</button>
                        </div>
                        <div className="text-sm bg-zinc-700 rounded-lg px-3 py-2">{v.conteudo.titulo_ml}</div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {v.conteudo.tags.map((tag, i) => (
                          <span key={i} className="text-xs bg-violet-500/10 text-violet-300 border border-violet-500/20 px-2 py-0.5 rounded-full">{tag}</span>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          const text = Array.from(variacoesResults.entries()).map(([cor, res]) =>
                            `=== ${nome} - ${cor} ===\nShopee: ${res.conteudo.titulo_shopee}\nML: ${res.conteudo.titulo_ml}\nPreço: R$ ${res.preco.precoVenda.toFixed(2)}\nTags: ${res.conteudo.tags.join(", ")}\n`
                          ).join("\n");
                          copyToClipboard(text, "lote-tudo");
                        }}
                        className="w-full text-xs py-2 border border-zinc-600 rounded-lg text-zinc-400 hover:text-white hover:border-zinc-500 transition-colors"
                      >
                        {copied === "lote-tudo" ? "✓ Copiado!" : "Copiar tudo (todas as cores)"}
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── RESULTADOS ── */}
      {(preco || conteudo || imagePrompts) && (
        <div className="space-y-5 animate-fade-in">

          {/* Preço */}
          {preco && (
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
              <h3 className="text-lg font-bold mb-4">Cálculo de Preço</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Peso", value: `${preco.pesoKg}kg`, color: "" },
                  { label: "Custo Material", value: `R$ ${preco.custoMaterial.toFixed(2)}`, color: "text-red-400" },
                  { label: "Preço Venda", value: `R$ ${preco.precoVenda.toFixed(2)}`, color: "text-green-400" },
                  { label: "Lucro", value: `R$ ${preco.lucro.toFixed(2)}`, color: "text-violet-400" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-zinc-800 rounded-lg p-4 text-center">
                    <div className="text-xs text-zinc-500 mb-1">{label}</div>
                    <div className={`text-xl font-bold ${color}`}>{value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Título e Descrição */}
          {conteudo && (
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Título e Descrição</h3>
                <button onClick={handleGerarConteudo} disabled={isLoading} className="text-xs text-violet-400 hover:text-violet-300 disabled:text-zinc-600 border border-violet-500/30 hover:border-violet-500/60 px-3 py-1.5 rounded-lg transition-all">
                  Regerar
                </button>
              </div>

              {[
                { label: "Título Shopee", text: conteudo.titulo_shopee, key: "shopee", max: 120 },
                { label: "Título Mercado Livre", text: conteudo.titulo_ml, key: "ml", max: 60 },
              ].map(({ label, text, key, max }) => (
                <div key={key}>
                  <div className="flex justify-between mb-1">
                    <label className="text-sm text-zinc-400">{label} <span className="text-zinc-600 text-xs">({text?.length ?? 0}/{max})</span></label>
                    <button onClick={() => copyToClipboard(text, key)} className="text-xs text-violet-400 hover:text-violet-300">{copied === key ? "✓ Copiado!" : "Copiar"}</button>
                  </div>
                  <div className="bg-zinc-800 rounded-lg px-4 py-3 text-sm">{text}</div>
                </div>
              ))}

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm text-zinc-400">Descrição</label>
                  <button onClick={() => copyToClipboard(conteudo.descricao, "desc")} className="text-xs text-violet-400 hover:text-violet-300">{copied === "desc" ? "✓ Copiado!" : "Copiar"}</button>
                </div>
                <div className="bg-zinc-800 rounded-lg px-4 py-3 text-sm whitespace-pre-wrap max-h-64 overflow-y-auto">{conteudo.descricao}</div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm text-zinc-400">Tags</label>
                  <button onClick={() => copyToClipboard(conteudo.tags.join(", "), "tags")} className="text-xs text-violet-400 hover:text-violet-300">{copied === "tags" ? "✓ Copiado!" : "Copiar"}</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {conteudo.tags.map((tag, i) => (
                    <span key={i} className="bg-violet-500/10 text-violet-300 border border-violet-500/20 px-3 py-1 rounded-full text-xs">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Prompts de Imagem */}
          {imagePrompts && (
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Prompts para Imagens</h3>
                <button onClick={handleGerarImagens} disabled={isLoading} className="text-xs text-indigo-400 hover:text-indigo-300 disabled:text-zinc-600 border border-indigo-500/30 hover:border-indigo-500/60 px-3 py-1.5 rounded-lg transition-all">
                  Regerar
                </button>
              </div>

              <p className="text-sm text-zinc-400">Use no <strong className="text-zinc-300">Gemini</strong>, <strong className="text-zinc-300">DALL-E</strong> ou <strong className="text-zinc-300">Midjourney</strong> — ou gere direto aqui se tiver a chave da Stability AI.</p>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-zinc-800 border border-zinc-700 text-zinc-400 px-2 py-1 rounded">Fundo: {fundoImagem}</span>
                <span className="bg-zinc-800 border border-zinc-700 text-zinc-400 px-2 py-1 rounded">Estilo: {estiloFoto}</span>
              </div>

              {imagePrompts.dicas && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-sm text-amber-300">
                  💡 {imagePrompts.dicas}
                </div>
              )}

              <div className="space-y-3">
                {imagePrompts.prompts.map((prompt, i) => (
                  <div key={i} className="bg-zinc-800 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-zinc-400">
                        {i + 1}. {["Principal", "Lifestyle", "Detalhe", "Escala", "Embalagem"][i]}
                      </span>
                      <div className="flex gap-2">
                        <button onClick={() => copyToClipboard(prompt, `img${i}`)} className="text-xs text-indigo-400 hover:text-indigo-300">
                          {copied === `img${i}` ? "✓" : "Copiar"}
                        </button>
                        <button
                          onClick={() => handleGerarImagemReal(i, prompt)}
                          disabled={gerandoImgReal !== null}
                          className="text-xs bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded transition-all disabled:opacity-50"
                        >
                          {gerandoImgReal === i ? "Gerando..." : "Gerar imagem"}
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-zinc-300 leading-relaxed">{prompt}</p>
                    {imagensReais.has(i) && (
                      <div className="mt-3">
                        <img src={imagensReais.get(i)} alt={`Imagem ${i + 1}`} className="rounded-lg w-full max-w-xs" />
                        <a href={imagensReais.get(i)} download={`imagem-${i + 1}-${nome.replace(/\s+/g, "-").toLowerCase()}.png`} className="mt-1 inline-block text-xs text-indigo-400 hover:text-indigo-300">
                          Baixar PNG
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dimensões e Remover Fundo */}
          {(conteudo || preco) && (
            <>
              <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
                <h3 className="text-lg font-bold mb-4">Dimensões do Pacote</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "Largura", value: dimensoes.largura },
                    { label: "Altura", value: dimensoes.altura },
                    { label: "Profundidade", value: dimensoes.profundidade },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-zinc-800 rounded-lg p-4 text-center">
                      <div className="text-xs text-zinc-500 mb-1">{label}</div>
                      <div className="text-xl font-bold">{value}cm</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Estúdio de Imagem */}
              <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
                <h3 className="text-lg font-bold mb-1">Estúdio de Imagem</h3>
                <p className="text-sm text-zinc-400 mb-4">
                  Faça upload de qualquer foto do produto (MakeWorld, etc.) e troque o fundo/cenário.
                </p>
                <RemoveBgUploader />
              </div>

              {/* Exportar */}
              {conteudo && preco && (
                <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
                  <h3 className="text-lg font-bold mb-4">Exportar Produto</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() => {
                        const data = { titulo: conteudo.titulo_shopee, descricao: conteudo.descricao, preco: preco.precoVenda, peso: preco.pesoKg * 1000, tags: conteudo.tags, dimensoes, material, cor };
                        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `shopee-${nome.replace(/\s+/g, "-").toLowerCase()}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 rounded-lg transition-colors"
                    >
                      Exportar para Shopee
                    </button>
                    <button
                      onClick={() => {
                        const data = { titulo: conteudo.titulo_ml, descricao: conteudo.descricao, preco: preco.precoVenda, peso: preco.pesoKg * 1000, tags: conteudo.tags, dimensoes, material, cor };
                        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `ml-${nome.replace(/\s+/g, "-").toLowerCase()}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 rounded-lg transition-colors"
                    >
                      Exportar para Mercado Livre
                    </button>
                  </div>
                  <p className="text-xs text-zinc-500 mt-3 text-center">Quando as APIs estiverem configuradas, o cadastro será automático.</p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── MODAIS ── */}
      {showPerfil && (
        <PerfilModal
          onClose={() => setShowPerfil(false)}
          onSalvar={(perfil) => setPerfilLoja(perfil)}
        />
      )}

      {showHistorico && (
        <HistoricoPanel
          historico={historico}
          onClose={() => setShowHistorico(false)}
          onCarregar={handleCarregarHistorico}
          onAtualizar={() => getHistorico().then(setHistorico)}
        />
      )}
    </div>
  );
}

// ── Estúdio de Imagem — Upload + Trocar Cenário ──

const CENARIOS_RAPIDOS = [
  { label: "Fundo branco", prompt: "pure white background, studio photography" },
  { label: "Mesa de madeira", prompt: "rustic wooden table surface, warm lighting, product photography" },
  { label: "Mármore branco", prompt: "white marble surface, luxury product photography, soft shadows" },
  { label: "Prateleira na parede", prompt: "modern wall shelf with soft ambient lighting, scandinavian style" },
  { label: "Jardim / natureza", prompt: "lush green garden, natural sunlight, bokeh background" },
  { label: "Sala moderna", prompt: "modern minimalist living room, soft natural light" },
  { label: "Setup gamer RGB", prompt: "gaming desk with RGB lights, dark background, neon glow" },
  { label: "Gradiente roxo", prompt: "smooth purple violet gradient background, studio lighting" },
  { label: "Cenário natal", prompt: "christmas decoration, pine cones, fairy lights, cozy holiday atmosphere" },
  { label: "Cenário RPG", prompt: "fantasy dungeon stone table with candles, medieval atmosphere" },
];

const FUNDOS_COR_SIMPLES = [
  { label: "Branco", css: "#ffffff", dark: true },
  { label: "Preto", css: "#000000", dark: false },
  { label: "Cinza", css: "#6b7280", dark: false },
  { label: "Bege", css: "#f5f0e8", dark: true },
  { label: "Azul", css: "#dbeafe", dark: true },
  { label: "Rosa", css: "#fce7f3", dark: true },
  { label: "Verde", css: "#dcfce7", dark: true },
  { label: "Roxo", css: "#4c1d95", dark: false },
];

function RemoveBgUploader() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [semFundo, setSemFundo] = useState<string | null>(null);
  const [resultado, setResultado] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingIA, setLoadingIA] = useState(false);
  const [etapa, setEtapa] = useState("");
  const [cenarioCustom, setCenarioCustom] = useState("");
  const [aba, setAba] = useState<"ia" | "cor">("ia");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setArquivo(file);
    setSemFundo(null);
    setResultado(null);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  // Passo 1: Remover fundo
  const handleRemoverFundo = async () => {
    if (!arquivo) return;
    setLoading(true);
    setEtapa("Removendo fundo...");
    setSemFundo(null);
    const formData = new FormData();
    formData.append("image", arquivo);
    try {
      const res = await fetch("/api/remove-bg", { method: "POST", body: formData });
      const data = await res.json();
      if (data.image) {
        setSemFundo(data.image);
        setEtapa("Fundo removido! Agora escolha um cenário.");
      } else {
        alert("Erro: " + (data.error || "Falha ao remover fundo"));
        setEtapa("");
      }
    } catch {
      alert("Erro ao enviar imagem");
      setEtapa("");
    } finally {
      setLoading(false);
    }
  };

  // Passo 2 opção A: Trocar cenário com IA (Stability AI)
  const handleTrocarCenarioIA = async (promptCenario: string) => {
    if (!arquivo) return;
    setLoadingIA(true);
    setEtapa(`Aplicando cenário com IA...`);
    setResultado(null);
    const formData = new FormData();
    formData.append("image", arquivo);
    formData.append("background_prompt", promptCenario);
    try {
      const res = await fetch("/api/replace-background", { method: "POST", body: formData });
      const data = await res.json();
      if (data.image) {
        setResultado(data.image);
        setEtapa("Pronto!");
      } else {
        alert(data.error || "Erro ao trocar cenário");
        setEtapa("");
      }
    } catch {
      alert("Erro ao processar");
      setEtapa("");
    } finally {
      setLoadingIA(false);
    }
  };

  // Passo 2 opção B: Aplicar cor simples via canvas
  const handleAplicarCor = (css: string) => {
    const src = semFundo || preview;
    if (!src) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      setResultado(canvas.toDataURL("image/png"));
    };
    img.src = src;
  };

  return (
    <div className="space-y-4">
      {/* Upload */}
      <div>
        <label className="block text-sm text-zinc-400 mb-2">
          Faça upload de uma foto do produto (MakeWorld, foto tirada, render...)
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="block w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-violet-600 file:text-white hover:file:bg-violet-500 file:cursor-pointer"
        />
      </div>

      {/* Preview original + remover fundo */}
      {preview && (
        <div className="grid grid-cols-2 gap-4 items-start">
          <div>
            <p className="text-xs text-zinc-500 mb-2">Foto original</p>
            <img src={preview} alt="Original" className="rounded-lg w-full" />
          </div>
          <div className="space-y-2">
            {semFundo ? (
              <>
                <p className="text-xs text-zinc-500 mb-2">Sem fundo</p>
                <img src={semFundo} alt="Sem fundo" className="rounded-lg w-full bg-[repeating-conic-gradient(#333_0%_25%,#444_0%_50%)] bg-[length:16px_16px]" />
                <a href={semFundo} download="sem-fundo.png" className="text-xs text-violet-400 hover:text-violet-300 block">Baixar PNG transparente</a>
              </>
            ) : (
              <button
                onClick={handleRemoverFundo}
                disabled={loading}
                className="w-full py-2.5 bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50 text-white text-sm rounded-lg transition-colors"
              >
                {loading ? "Removendo fundo..." : "Remover Fundo (remove.bg)"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Trocar cenário — só aparece após ter imagem */}
      {preview && (
        <div className="border border-zinc-700 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-zinc-300">Trocar Cenário / Fundo</p>
            <div className="flex gap-1">
              <button onClick={() => setAba("ia")} className={`text-xs px-3 py-1 rounded-full border transition-all ${aba === "ia" ? "border-violet-500 bg-violet-500/10 text-violet-300" : "border-zinc-700 text-zinc-500"}`}>
                IA (realista)
              </button>
              <button onClick={() => setAba("cor")} className={`text-xs px-3 py-1 rounded-full border transition-all ${aba === "cor" ? "border-violet-500 bg-violet-500/10 text-violet-300" : "border-zinc-700 text-zinc-500"}`}>
                Cor simples
              </button>
            </div>
          </div>

          {aba === "ia" && (
            <div className="space-y-3">
              <p className="text-xs text-zinc-500">A IA remove o fundo automaticamente e coloca o produto no cenário escolhido. Requer <span className="text-zinc-300">STABILITY_API_KEY</span> no .env.local</p>
              <div className="flex flex-wrap gap-2">
                {CENARIOS_RAPIDOS.map((c) => (
                  <button
                    key={c.label}
                    onClick={() => handleTrocarCenarioIA(c.prompt)}
                    disabled={loadingIA}
                    className="text-xs px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-violet-500/50 rounded-lg text-zinc-300 transition-all disabled:opacity-50"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={cenarioCustom}
                  onChange={(e) => setCenarioCustom(e.target.value)}
                  placeholder="Descreva o cenário em inglês ou português..."
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                />
                <button
                  onClick={() => cenarioCustom && handleTrocarCenarioIA(cenarioCustom)}
                  disabled={loadingIA || !cenarioCustom}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-700 text-white text-sm rounded-lg transition-colors"
                >
                  {loadingIA ? "..." : "Aplicar"}
                </button>
              </div>
            </div>
          )}

          {aba === "cor" && (
            <div className="space-y-2">
              <p className="text-xs text-zinc-500">Aplica uma cor sólida no fundo. Grátis, sem API extra. Funciona melhor com a imagem sem fundo.</p>
              <div className="flex flex-wrap gap-2">
                {FUNDOS_COR_SIMPLES.map((f) => (
                  <button
                    key={f.label}
                    onClick={() => handleAplicarCor(f.css)}
                    style={{ background: f.css, color: f.dark ? "#000" : "#fff" }}
                    className="text-xs px-3 py-1.5 rounded-lg font-medium border-2 border-transparent hover:border-violet-500 transition-all"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {etapa && (
            <p className="text-xs text-zinc-400 italic">{etapa}</p>
          )}
        </div>
      )}

      {/* Resultado final */}
      {resultado && (
        <div className="border border-emerald-800/50 rounded-xl p-4">
          <p className="text-xs text-zinc-400 mb-3 font-medium">Resultado:</p>
          <img src={resultado} alt="Resultado" className="rounded-lg w-full max-w-sm" />
          <a href={resultado} download="produto-editado.png" className="mt-2 inline-block text-sm text-violet-400 hover:text-violet-300 font-medium">
            Baixar PNG
          </a>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
