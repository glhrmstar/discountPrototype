"use client";

import { useEffect, useRef } from "react";
import { degrade } from "@/components/CatalogScreen";
import { MetodoPagamento, PrecoOriginal, ResumoValores, type OpcaoMetodo } from "@/components/CartScreen";
import Icon from "@/components/Icon";
import { Progresso, SeloItem, Stepper } from "@/components/ui";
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
 * Bottom sheet quase em tela cheia (72px abaixo do topo), sobre a galeria escurecida: o conteúdo rola por dentro e
 * "Confirmar e pagar" fica fixo no rodapé. Fecha pelo X, Limpar, lixeira, toque fora ou Esc.
 * As gavetas de pagamento (z-20/30) abrem por cima dele (z-[11]/z-[12], acima da barra inferior z-10).
 *
 * Tela 4 — "Comprar agora" (Figma 245:1533 · 245:1721 · 246:1831): compra imediata só deste item, sem mexer no carrinho.
 * Usa os mesmos blocos do carrinho (resumo dos valores, método de pagamento e gavetas de pagamento).
 */
export default function BuyNowScreen({ pacote: p, qtd, metodo, cartaoFinal, parcelas, alertaN, onMais, onMenos, onFechar, onMetodo, onTrocarMetodo, onCheckout }: Props) {
  const itens = { [p.id]: qtd };
  const v = precoExibido(p, qtd);
  const nome = nomeItem(p);
  const fechar = useRef<HTMLButtonElement>(null);
  const aoFechar = useRef(onFechar);
  useEffect(() => {
    aoFechar.current = onFechar;
  });

  /* trava a rolagem da galeria, foca o X e fecha com Esc (só quando nenhuma gaveta de pagamento está aberta por cima) */
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    fechar.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && document.querySelectorAll('[role="dialog"][aria-modal="true"]').length === 1) aoFechar.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
    <div className="fixed inset-0 z-[11] animate-fade-in bg-black/50" onClick={onFechar} aria-hidden />
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Comprar agora: ${nome}`}
      className="fixed inset-x-0 top-[calc(72px+env(safe-area-inset-top))] bottom-0 z-[12] mx-auto flex w-full max-w-[430px] animate-sheet-up flex-col overflow-hidden rounded-t-3xl bg-white leading-[normal]"
    >
    <span aria-hidden className="mx-auto mt-2 h-[5px] w-9 flex-none rounded-full bg-[#dcdcdc]" />
    <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto overscroll-contain px-4 pt-2 pb-8">
      <div className="flex flex-col gap-4">
        <div className="flex justify-end">
          <button ref={fechar} type="button" onClick={onFechar} aria-label="Fechar" className="-m-2 p-2">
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

    </div>
    <div className="flex-none border-t border-divisoria/20 bg-white px-4 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))]">
      <button type="button" onClick={onCheckout} className="h-12 w-full rounded-lg bg-cta text-base font-semibold text-white">Confirmar e pagar</button>
    </div>
    </div>
    </>
  );
}
