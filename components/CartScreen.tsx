"use client";

import { useEffect, useRef } from "react";
import { PacoteCard, degrade, type AcoesItem } from "@/components/CatalogScreen";
import { BarraInferior, Header, Progresso, Radio, SeloItem, Stepper } from "@/components/ui";
import { asset } from "@/lib/asset";
import { PACOTES, ehIndividual, formatarBRL, nomeItem, pacotePorId, precoExibido, resumo, type Itens } from "@/lib/catalogo";
import { PARCELAS_MAX, textoParcela, valorParcela, type MetodoId } from "@/lib/pagamento";

export type OpcaoMetodo = MetodoId | "novo";


/** Ícone de cada método. O cartão salvo mostra a bandeira (Mastercard no protótipo). */
export const iconeMetodo = (m: OpcaoMetodo) =>
  m === "pix" ? <img src={asset("/assets/pix.png")} width={16} height={16} alt="" />
  : m === "apple" ? <img src={asset("/assets/applepay.png")} width={24} height={24} alt="" />
  : m === "cartao" ? <img src={asset("/assets/mastercard.svg")} width={32} height={32} alt="Mastercard" />
  : <img src={asset("/assets/cartao.svg")} width={16} height={16} alt="" />;

/** Pix primeiro; depois o cartão salvo, novo cartão e Apple Pay. */
export function opcoesMetodo(cartaoFinal: string | null, totalCentavos: number, parcelas: number) {
  const opcoes: { id: OpcaoMetodo; nome: string; sub?: string }[] = [
    { id: "pix", nome: "Pix" },
    ...(cartaoFinal ? [{ id: "cartao" as const, nome: `**** ${cartaoFinal}`, sub: textoParcela(totalCentavos, parcelas, formatarBRL) }] : []),
    { id: "novo", nome: "Novo cartão de crédito", sub: `Em até ${PARCELAS_MAX}x sem juros` },
    { id: "apple", nome: "Apple Pay" },
  ];
  return opcoes;
}

type MetodoProps = {
  metodo: MetodoId | null;
  /** 4 últimos dígitos do cartão adicionado nesta sessão. */
  cartaoFinal: string | null;
  /** Parcelas escolhidas para o cartão (1 a PARCELAS_MAX). */
  parcelas: number;
  totalCentavos: number;
  /** Incrementa a cada "Confirmar e pagar" sem método: mostra o alerta e rola até a seção. */
  alertaN: number;
  onMetodo: (m: OpcaoMetodo) => void;
  /** Toque no cartão escolhido: abre a gaveta "Método de pagamento" para trocar. */
  onTrocarMetodo: () => void;
};

/** "Método de pagamento": radios, ou só o cartão escolhido (Figma 57:5253). Usado no carrinho e no Comprar agora. */
export function MetodoPagamento({ metodo, cartaoFinal, parcelas, totalCentavos, alertaN, onMetodo, onTrocarMetodo }: MetodoProps) {
  const secao = useRef<HTMLElement>(null);
  const alerta = alertaN > 0 && !metodo;
  const opcoes = opcoesMetodo(cartaoFinal, totalCentavos, parcelas);

  useEffect(() => {
    if (alertaN === 0) return;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    secao.current?.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
  }, [alertaN]);

  return (
    <section ref={secao} className="flex scroll-mt-[120px] flex-col gap-4" aria-labelledby="pag-titulo">
      <h2 id="pag-titulo" className="text-base font-semibold">Método de pagamento</h2>
      {metodo === "cartao" && cartaoFinal ? (
        <button
          type="button"
          onClick={onTrocarMetodo}
          aria-label={`Cartão final ${cartaoFinal}, ${textoParcela(totalCentavos, parcelas, formatarBRL)}. Trocar método de pagamento`}
          className="flex min-h-14 items-center gap-3 rounded-xl border border-[#dcdcdc] px-3 py-1.5 text-left"
        >
          <span className="grid size-10 shrink-0 place-items-center">{iconeMetodo("cartao")}</span>
          <span className="min-w-0 flex-1 text-base whitespace-nowrap">**** {cartaoFinal}</span>
          {/* parcelas à direita, junto da seta; sem "sem juros" para caber em uma linha (como na conclusão) */}
          <span className="-mr-1 shrink-0 text-base whitespace-nowrap text-muted">{parcelas}x de {formatarBRL(valorParcela(totalCentavos, parcelas))}</span>
          <img src={asset("/assets/seta-dir.svg")} width={16} height={16} alt="" className="shrink-0" />
        </button>
      ) : (
        <div
          key={alertaN}
          role="radiogroup"
          aria-labelledby="pag-titulo"
          aria-invalid={alerta || undefined}
          aria-describedby={alerta ? "pag-erro" : undefined}
          className={`flex flex-col overflow-hidden rounded-xl border bg-white ${alerta ? "animate-shake border-cta shadow-[0_0_0_3px_rgba(255,81,0,0.18)]" : "border-[#dcdcdc]"}`}
        >
          {opcoes.map((o, i) => {
            const on = metodo === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onMetodo(o.id)}
                className={`flex h-[72px] items-center gap-3 px-3 text-left text-base ${i ? "border-t border-[#dcdcdc]" : ""}`}
              >
                <span className="grid size-10 shrink-0 place-items-center">{iconeMetodo(o.id)}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span>{o.nome}</span>
                  {o.sub && <span className="text-sm text-muted">{o.sub}</span>}
                </span>
                <Radio on={on} />
              </button>
            );
          })}
        </div>
      )}
      {alerta && <p id="pag-erro" role="alert" className="-mt-1 text-sm text-[#d92d20]">Selecione um método de pagamento para continuar.</p>}
    </section>
  );
}

/** "Resumo dos valores": subtotal, desconto e total. */
export function ResumoValores({ itens }: { itens: Itens }) {
  const r = resumo(itens);
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">Resumo dos valores</h2>
      <dl className="flex flex-col overflow-hidden rounded-xl border border-[#dcdcdc] text-base">
        <div className="flex h-12 items-center justify-between px-3"><dt>Subtotal</dt><dd>{formatarBRL(r.totalDeCentavos)}</dd></div>
        {r.totalDeCentavos > r.totalPorCentavos && (
          <div className="flex h-12 items-center justify-between px-3"><dt>Desconto</dt><dd className="text-ok">- {formatarBRL(r.totalDeCentavos - r.totalPorCentavos)}</dd></div>
        )}
        <div className="flex h-12 items-center justify-between border-t border-[#dcdcdc] bg-surface px-3 font-semibold"><dt>Total</dt><dd>{formatarBRL(r.totalPorCentavos)}</dd></div>
      </dl>
    </section>
  );
}

/** "Original: R$ X" (só o valor riscado, quando há desconto) e o preço em destaque. */
export function PrecoOriginal({ deCentavos, porCentavos, grande }: { deCentavos: number; porCentavos: number; grande?: boolean }) {
  return (
    <div className="flex flex-col gap-2 leading-none">
      {deCentavos > porCentavos && (
        <span className={`${grande ? "text-base" : "text-sm"} text-muted`}>
          Original: <s>{formatarBRL(deCentavos)}</s>
        </span>
      )}
      <span className={`${grande ? "text-[40px]" : "text-xl"} font-semibold`}>{formatarBRL(porCentavos)}</span>
    </div>
  );
}

type Props = AcoesItem & Omit<MetodoProps, "totalCentavos"> & {
  itens: Itens;
  onVoltar: () => void;
  onCheckout: () => void;
};

/**
 * Telas 6 a 9 — Revisar carrinho (Figma 246:2836): itens, método de pagamento, resumo, "Compre também".
 * Item: miniatura + consultas + selo; a consulta avulsa mostra a barra de desconto e o preço por consulta.
 */
export default function CartScreen({ itens, metodo, cartaoFinal, parcelas, alertaN, onMetodo, onTrocarMetodo, onVoltar, onCheckout, ...acoes }: Props) {
  const r = resumo(itens);
  const ids = Object.keys(itens).filter((id) => pacotePorId(id));
  const sugestoes = PACOTES.filter((p) => !itens[p.id]);

  return (
    <div className="flex flex-col gap-8 px-4 pb-[calc(120px+env(safe-area-inset-bottom))] leading-[normal]">
      <Header titulo="Revisar carrinho" onVoltar={onVoltar} />

      <section aria-label="Consultas no carrinho" className="flex flex-col gap-8 border-b border-[#dcdcdc] pb-8">
        {ids.length === 0 && <p className="rounded-xl border border-dashed border-[#dcdcdc] p-6 text-center text-sm text-muted">Seu carrinho está vazio.</p>}
        {ids.map((id, n) => {
          const p = pacotePorId(id)!;
          const qtd = itens[id];
          const v = precoExibido(p, qtd);
          const nome = nomeItem(p);
          return (
            <article key={id} aria-label={nome} className={`flex flex-col gap-6 ${n ? "border-t border-[#dcdcdc] pt-8" : ""}`}>
              <div className="flex items-center gap-3">
                <span aria-hidden className={`min-h-[54px] w-8 shrink-0 self-stretch rounded-xl border ${p.tag ? "border-[#e6d0fd]" : "border-[#fee0be]"}`} style={{ background: degrade(!!p.tag, 144.27) }} />
                <div className="flex min-h-[54px] min-w-0 flex-1 flex-col justify-center gap-1 text-xl leading-[normal]">
                  {p.linhas.map((l) => <span key={l}>{l}</span>)}
                </div>
                <SeloItem pacote={p} />
              </div>
              {ehIndividual(p) && <Progresso pacote={p} qtd={qtd} pequeno />}
              <PrecoOriginal deCentavos={v.deCentavos} porCentavos={v.porCentavos} />
              <div className="flex items-center justify-between">
                <button type="button" onClick={() => acoes.onRemover(id)} className="text-xs font-semibold underline">Remover</button>
                <Stepper laranja qtd={qtd} nome={nome} onMais={() => acoes.onMais(id)} onMenos={() => acoes.onMenos(id)} onRemover={() => acoes.onRemover(id)} className="justify-start gap-3 border border-[#dcdcdc]" />
              </div>
            </article>
          );
        })}
      </section>

      {r.quantidade > 0 && (
        <>
          <MetodoPagamento metodo={metodo} cartaoFinal={cartaoFinal} parcelas={parcelas} totalCentavos={r.totalPorCentavos} alertaN={alertaN} onMetodo={onMetodo} onTrocarMetodo={onTrocarMetodo} />
          <ResumoValores itens={itens} />
        </>
      )}

      {sugestoes.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-base font-semibold">Compre também</h2>
          <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
            {sugestoes.map((p) => (
              <PacoteCard key={p.id} pacote={p} qtd={0} className="w-[175px] flex-none snap-start" {...acoes} />
            ))}
          </div>
        </section>
      )}

      {r.quantidade > 0 && (
        <BarraInferior>
          {/* Figma 57:5140: checkout com um botão só; sem método, destaca a seção de pagamento */}
          <button type="button" onClick={onCheckout} className="h-12 w-full rounded-lg bg-cta text-base font-semibold text-white">Confirmar e pagar</button>
        </BarraInferior>
      )}
    </div>
  );
}
