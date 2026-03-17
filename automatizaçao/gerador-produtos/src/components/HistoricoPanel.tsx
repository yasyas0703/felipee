"use client";

import { removerProduto, formatarData } from "@/lib/storage";
import type { ProdutoHistorico } from "@/lib/storage";

interface Props {
  historico: ProdutoHistorico[];
  onClose: () => void;
  onCarregar: (produto: ProdutoHistorico) => void;
  onAtualizar: () => void;
}

export default function HistoricoPanel({ historico, onClose, onCarregar, onAtualizar }: Props) {
  const handleRemover = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Remover este produto do histórico?")) {
      await removerProduto(id);
      onAtualizar();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold">Histórico de Produtos</h2>
            <p className="text-xs text-zinc-500 mt-0.5">{historico.length} produto(s) salvo(s) — clique para carregar</p>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white text-xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 transition-colors">✕</button>
        </div>

        {/* Lista */}
        <div className="overflow-y-auto flex-1 p-4 space-y-3">
          {historico.length === 0 ? (
            <div className="text-center py-12 text-zinc-500">
              <div className="text-4xl mb-3">📦</div>
              <p>Nenhum produto gerado ainda.</p>
              <p className="text-xs mt-1">Os produtos gerados aparecem aqui automaticamente.</p>
            </div>
          ) : (
            historico.map((produto) => (
              <div
                key={produto.id}
                onClick={() => { onCarregar(produto); onClose(); }}
                className="bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 hover:border-violet-500/50 rounded-xl p-4 cursor-pointer transition-all group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-white truncate">{produto.nome}</span>
                      <span className="text-xs text-zinc-500 bg-zinc-700 px-2 py-0.5 rounded-full flex-shrink-0">{produto.cor}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-zinc-500">
                      <span>{produto.material}</span>
                      <span>•</span>
                      <span>{produto.tamanho}</span>
                      <span>•</span>
                      <span>{produto.categoria}</span>
                      {produto.preco && (
                        <>
                          <span>•</span>
                          <span className="text-green-400">R$ {produto.preco.precoVenda.toFixed(2)}</span>
                        </>
                      )}
                    </div>
                    {produto.conteudo?.titulo_shopee && (
                      <p className="text-xs text-zinc-500 mt-1.5 truncate italic">"{produto.conteudo.titulo_shopee}"</p>
                    )}
                    <div className="flex gap-2 mt-2">
                      {produto.conteudo && <span className="text-xs bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full">Título ✓</span>}
                      {produto.imagePrompts && <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">Imagens ✓</span>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span className="text-xs text-zinc-600">{formatarData(produto.timestamp)}</span>
                    <button
                      onClick={(e) => handleRemover(produto.id, e)}
                      className="text-xs text-zinc-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
