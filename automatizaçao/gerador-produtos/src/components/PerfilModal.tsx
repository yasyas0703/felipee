"use client";

import { useState, useEffect } from "react";
import { getPerfil, salvarPerfil } from "@/lib/storage";
import type { PerfilLoja } from "@/lib/storage";

interface Props {
  onClose: () => void;
  onSalvar: (perfil: PerfilLoja) => void;
}

const TOM_OPTIONS = [
  { value: "descontraido", label: "Descontraído", desc: "Informal, use emojis, próximo do cliente" },
  { value: "profissional", label: "Profissional", desc: "Formal, técnico, confiável" },
  { value: "animado", label: "Animado / Energético", desc: "Entusiasmado, com muito destaque e exclamações" },
] as const;

export default function PerfilModal({ onClose, onSalvar }: Props) {
  const [nomeLoja, setNomeLoja] = useState("");
  const [diferenciais, setDiferenciais] = useState("");
  const [tomVoz, setTomVoz] = useState<PerfilLoja["tomVoz"]>("descontraido");
  const [palavrasChave, setPalavrasChave] = useState("");

  useEffect(() => {
    getPerfil().then((perfil) => {
      if (perfil) {
        setNomeLoja(perfil.nomeLoja);
        setDiferenciais(perfil.diferenciais);
        setTomVoz(perfil.tomVoz);
        setPalavrasChave(perfil.palavrasChave);
      }
    });
  }, []);

  const handleSalvar = async () => {
    const perfil: PerfilLoja = { nomeLoja, diferenciais, tomVoz, palavrasChave };
    await salvarPerfil(perfil);
    onSalvar(perfil);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold">Perfil da Loja</h2>
              <p className="text-sm text-zinc-400 mt-0.5">Injetado automaticamente em todas as gerações</p>
            </div>
            <button onClick={onClose} className="text-zinc-500 hover:text-white text-xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 transition-colors">✕</button>
          </div>

          <div className="space-y-5">
            {/* Nome da loja */}
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Nome da loja</label>
              <input
                type="text"
                value={nomeLoja}
                onChange={(e) => setNomeLoja(e.target.value)}
                placeholder="Ex: Print3D Store, Maker Lab, 3D Criações..."
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            {/* Diferenciais */}
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Diferenciais da loja</label>
              <textarea
                value={diferenciais}
                onChange={(e) => setDiferenciais(e.target.value)}
                placeholder="Ex: filamento importado premium, envio rápido em 24h, embalagem reforçada, personalização gratuita, 100% feito no Brasil..."
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors text-sm resize-none"
              />
              <p className="text-xs text-zinc-600 mt-1">Separe por vírgula. Aparecem na descrição automaticamente.</p>
            </div>

            {/* Tom de voz */}
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Tom de voz</label>
              <div className="space-y-2">
                {TOM_OPTIONS.map((op) => (
                  <button
                    key={op.value}
                    onClick={() => setTomVoz(op.value)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      tomVoz === op.value
                        ? "border-violet-500 bg-violet-500/10"
                        : "border-zinc-700 bg-zinc-800 hover:border-zinc-600"
                    }`}
                  >
                    <span className="font-medium text-sm">{op.label}</span>
                    <span className="text-xs text-zinc-500 ml-2">— {op.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Palavras-chave */}
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Palavras-chave sempre incluir</label>
              <input
                type="text"
                value={palavrasChave}
                onChange={(e) => setPalavrasChave(e.target.value)}
                placeholder="Ex: impressão 3D, feito no Brasil, personalizado, presente criativo..."
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors text-sm"
              />
              <p className="text-xs text-zinc-600 mt-1">Essas palavras aparecem sempre nos títulos e tags.</p>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors text-sm"
            >
              Cancelar
            </button>
            <button
              onClick={handleSalvar}
              className="flex-1 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold transition-colors text-sm"
            >
              Salvar Perfil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
