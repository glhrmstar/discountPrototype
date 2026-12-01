"use client";

import { degrade } from "@/components/CatalogScreen";
import { MetodoPagamento, PrecoOriginal, ResumoValores, type OpcaoMetodo } from "@/components/CartScreen";
import Icon from "@/components/Icon";
import { BarraInferior, Progresso, SeloItem, Stepper } from "@/components/ui";
import { ehIndividual, nomeItem, precoExibido, resumo, rotuloTipo, type Pacote } from "@/lib/catalogo";
import type { MetodoId } from "@/lib/pagamento";

type Props = {
  pacote: Pacote;
  qtd: number;
  metodo: MetodoId | null;
  cartaoFinal: string | null;
  parcelas: number;
  alertaN: number;
  onMais: () => void;
  onMenos: () => void;
  /** Fechar, "Limpar" e a lixeira cancelam a compra imediata (o carrinho não muda). */
  onFechar: () => void;
  onMetodo: (m: OpcaoMetodo) => void;
  onTrocarMetodo: () => void;
  onCheckout: () => void;
};

/**
 * Tela 4 — "Comprar agora" (Figma 245:1533 · 245:1721 · 246:1831): compra imediata só deste item, sem mexer no carrinho.
 * Usa os mesmos blocos do carrinho (resumo dos valores, método de pagamento e gavetas de pagamento).
 */
export default function BuyNowScreen({ pacote: p, qtd, metodo, cartaoFinal, parcelas, alertaN, onMais, onMenos, onFechar, onMetodo, onTrocarMetodo, onCheckout }: Props) {
  const itens = { [p.id]: qtd };
  const v = precoExibido(p, qtd);
  const nome = nomeItem(p);

  return (
    <div role="dialog" aria-label={`Comprar agora: ${nome}`} className="flex animate-sheet-up flex-col gap-8 px-4 pt-4 pb-[calc(120px+env(safe-area-inset-bottom))] leading-[normal]">
      <div className="flex flex-col gap-4">
        <div className="flex justify-end">
          <button type="button" onClick={onFechar} aria-label="Fechar" className="-m-2 p-2">
            <Icon name="fechar" size={24} />
          </button>
        </div>
        <div className="flex flex-col gap-8">
          {/* topo de 161px: tipo e selo em cima; consultas centralizadas no espaço abaixo */}
          <div
            className={`flex h-[161px] flex-col gap-6 overflow-hidden rounded-xl border p-4 ${p.tag ? "border-[#e6d0fd] text-roxo" : "border-[#fee0be] text-wine"}`}
            style={{ background: degrade(!!p.tag, 169.67) }}
          >
            <div className="flex items-center justify-between">
              {/* no Comprar agora o combo mostra o nome comercial (ex.: TERAPIA EM DIA); na galeria continua "COMBO" */}
              {/* nome do combo (ou CONSULTA) e selo em 14px */}
              <span className="text-sm font-bold whitespace-nowrap">{p.tag && p.nome ? p.nome.toUpperCase() : rotuloTipo(p)}</span>
              <SeloItem pacote={p} grande />
            </div>
            <div className="flex flex-1 flex-col justify-center gap-4 text-[32px] leading-none">
              {p.linhas.map((l) => <span key={l}>{l}</span>)}
            </div>
          </div>
          {ehIndividual(p) && <Progresso pacote={p} qtd={qtd} />}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <PrecoOriginal deCentavos={v.deCentavos} porCentavos={v.porCentavos} grande />
        <div className="flex items-center justify-between">
          <button type="button" onClick={onFechar} className="text-sm font-semibold underline">Limpar</button>
          <Stepper laranja qtd={qtd} nome={nome} onMais={onMais} onMenos={onMenos} onRemover={onFechar} className="w-[151px] border border-[#dcdcdc]" />
        </div>
      </div>

      <hr className="border-[#dcdcdc]" />
      <ResumoValores itens={itens} />
      <MetodoPagamento
        metodo={metodo}
        cartaoFinal={cartaoFinal}
        parcelas={parcelas}
        totalCentavos={resumo(itens).totalPorCentavos}
        alertaN={alertaN}
        onMetodo={onMetodo}
        onTrocarMetodo={onTrocarMetodo}
      />

      <BarraInferior>
        <button type="button" onClick={onCheckout} className="h-12 w-full rounded-lg bg-cta text-base font-semibold text-white">Confirmar e pagar</button>
      </BarraInferior>
    </div>
  );
}
