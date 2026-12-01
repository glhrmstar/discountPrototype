"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Icon from "@/components/Icon";
import {
  FAIXAS,
  LIMITE_POR_PACOTE,
  formatarBRL,
  percentualDesconto,
  precoUnitario,
  proximaFaixa,
  resumo,
  rotuloItens,
  type Itens,
  type Pacote,
} from "@/lib/catalogo";

/** Selo verde "50% OFF". 12px por padrão; grande: 14px (Comprar agora). */
export function Selo({ pct, grande }: { pct: number; grande?: boolean }) {
  return <span className={`rounded-full bg-ok px-2 py-1 font-bold whitespace-nowrap text-white ${grande ? "text-sm" : "text-xs"}`}>{pct}% OFF</span>;
}

/** Selo dourado das consultas avulsas: o desconto progressivo chega até a última faixa ("ATÉ 30% OFF"). */
export function SeloAte({ grande }: { grande?: boolean }) {
  return <span className={`rounded-full bg-ouro px-2 py-1 font-bold whitespace-nowrap text-white ${grande ? "text-sm" : "text-xs"}`}>ATÉ {FAIXAS[FAIXAS.length - 1][1]}% OFF</span>;
}

/** Selo do item: % OFF verde no combo, "ATÉ 30% OFF" dourado na consulta avulsa. */
export function SeloItem({ pacote: p, grande }: { pacote: Pacote; grande?: boolean }) {
  return p.tag ? <Selo pct={percentualDesconto(p)} grande={grande} /> : <SeloAte grande={grande} />;
}

type StepperProps = {
  qtd: number;
  nome: string;
  onMais: () => void;
  onMenos: () => void;
  onRemover: () => void;
  /** Ícones laranja (tela Revisar carrinho). */
  laranja?: boolean;
  className?: string;
};

/** Contador: lixeira com 1 unidade, "−" a partir de 2, "+" até o limite. */
export function Stepper({ qtd, nome, onMais, onMenos, onRemover, laranja, className = "" }: StepperProps) {
  const suf = laranja ? "-laranja" : "";
  return (
    <div className={`flex h-10 items-center justify-between rounded-lg bg-white py-1 ${className}`}>
      {qtd > 1 ? (
        <button type="button" onClick={onMenos} aria-label={`Diminuir ${nome}`} className="grid size-10 place-items-center">
          <Icon name={`menos${suf}`} size={24} />
        </button>
      ) : (
        <button type="button" onClick={onRemover} aria-label={`Remover ${nome} do carrinho`} className="grid size-10 place-items-center">
          <Icon name={`lixeira${suf}`} size={24} />
        </button>
      )}
      <span className="text-base font-medium text-[#4d4d4d]" aria-live="polite" aria-label={`Quantidade: ${qtd}`}>{qtd}</span>
      <button type="button" onClick={onMais} disabled={qtd >= LIMITE_POR_PACOTE} aria-label={`Adicionar mais um ${nome}`} className="disabled:opacity-40">
        <Icon name={`mais${suf}`} size={40} />
      </button>
    </div>
  );
}

/**
 * Barra de desconto progressivo das consultas avulsas (2/4/6/8 → 15/20/25/30%).
 * A mensagem fala em preço por consulta (Figma 245:1548); na última faixa, "Desconto máximo garantido!" (Figma 245:1812).
 * pequeno: versão do carrinho (14px, em linha).
 */
export function Progresso({ pacote, qtd, pequeno }: { pacote: Pacote; qtd: number; pequeno?: boolean }) {
  const prox = proximaFaixa(qtd);
  const quebra = pequeno ? " " : <br />;
  let anterior = 0;
  const barras = FAIXAS.map(([min]) => {
    const ok = qtd >= min;
    const largura = ok ? 100 : qtd > anterior ? Math.round(((qtd - anterior) / (min - anterior)) * 100) : 0;
    anterior = min;
    return { min, ok, largura };
  });
  return (
    <div className="flex flex-col gap-3">
      <p className={pequeno ? "text-sm leading-[1.5]" : "text-xl leading-[1.5]"}>
        {prox ? (
          <>
            Adicione mais {prox.faltam} {prox.faltam === 1 ? "consulta" : "consultas"}{quebra}e pague <b className="font-bold">{formatarBRL(precoUnitario(pacote, qtd + prox.faltam))} por cada uma</b>
          </>
        ) : (
          <>
            <b className="font-bold">Desconto máximo garantido!</b>{quebra}Você paga {formatarBRL(precoUnitario(pacote, qtd))} por consulta.
          </>
        )}
      </p>
      <div className="flex flex-col gap-2" aria-hidden>
        <div className="grid grid-cols-4 gap-[5px]">
          {barras.map((b) => (
            <span key={b.min} className="h-1 overflow-hidden rounded-full bg-surface">
              <span className={`block h-full rounded-full transition-[width] duration-300 ${b.ok ? "bg-ok" : "bg-cta"}`} style={{ width: `${b.largura}%` }} />
            </span>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-1">
          {FAIXAS.map(([min, pct]) => (
            <span key={min} className="flex justify-center text-xs leading-none whitespace-nowrap text-muted">
              {qtd >= min ? <Icon name="check" size={12} /> : `${pct}% OFF`}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Totais do carrinho (riscado, total e quantidade) + ação à direita. Sem posicionamento. */
export function Totais({ itens, acao }: { itens: Itens; acao: ReactNode }) {
  const r = resumo(itens);
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex min-w-0 flex-1 flex-col gap-1 whitespace-nowrap" aria-live="polite">
        <s className={`text-sm text-muted ${r.totalDeCentavos > r.totalPorCentavos ? "" : "invisible"}`}>{formatarBRL(r.totalDeCentavos)}</s>
        <div className="flex items-center gap-1">
          <b className="text-xl font-medium">{formatarBRL(r.totalPorCentavos)}</b>
          <span className="text-sm">/ {rotuloItens(r.quantidade)}</span>
        </div>
      </div>
      {acao}
    </div>
  );
}

/** Barra fixa no rodapé da tela, acima da área segura do iPhone. */
export function BarraInferior({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 mx-auto flex min-h-[calc(82px+env(safe-area-inset-bottom))] w-full max-w-[430px] flex-col justify-center border-t border-divisoria/20 bg-white/90 px-4 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] backdrop-blur-[5px]">
      {children}
    </div>
  );
}

export function BotaoVerCarrinho({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex h-10 items-center gap-5 rounded-xl bg-cta px-3 py-1 text-sm font-semibold whitespace-nowrap text-white">
      Ver carrinho <Icon name="carrinho" size={24} />
    </button>
  );
}

type SheetProps = {
  onFechar: () => void;
  titulo?: ReactNode;
  /** Nome acessível da gaveta; obrigatório quando o título não é texto simples. */
  rotulo?: string;
  rodape?: ReactNode;
  children: ReactNode;
  /** Espaço entre os blocos do conteúdo (Figma usa 32 ou 48). */
  gap?: "gap-8" | "gap-12";
  /** Gaveta aberta por cima de outra gaveta (ex.: Parcelas sobre Novo cartão). */
  topo?: boolean;
};

/** Gavetas abertas, da mais antiga para a mais nova: Esc fecha só a de cima. */
const abertas: symbol[] = [];

/** Gaveta inferior com fundo escuro; rola por dentro quando o conteúdo passa da tela. Esc e toque fora fecham. */
export function Sheet({ onFechar, titulo, rotulo, rodape, children, gap = "gap-8", topo }: SheetProps) {
  const fechar = useRef<HTMLButtonElement>(null);
  const aoFechar = useRef(onFechar);
  useEffect(() => {
    aoFechar.current = onFechar;
  });
  useEffect(() => {
    const id = Symbol("sheet");
    abertas.push(id);
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const foco = document.activeElement as HTMLElement | null;
    fechar.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && abertas[abertas.length - 1] === id) aoFechar.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      abertas.splice(abertas.indexOf(id), 1);
      document.body.style.overflow = anterior;
      window.removeEventListener("keydown", onKey);
      if (topo) foco?.focus({ preventScroll: true }); /* devolve o foco para quem abriu a gaveta de cima */
    };
  }, [topo]);

  return (
    <>
      <div className={`fixed inset-0 animate-fade-in bg-black/50 ${topo ? "z-40" : "z-20"}`} onClick={onFechar} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={rotulo ?? (typeof titulo === "string" ? titulo : undefined)}
        className={`fixed inset-x-0 bottom-0 mx-auto flex max-h-[calc(100dvh-56px)] w-full max-w-[430px] animate-sheet-up flex-col overflow-hidden rounded-t-3xl bg-white leading-[normal] ${topo ? "z-50" : "z-30"}`}
      >
        <div className={`flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-4 ${rodape ? "pb-6" : "pb-[calc(16px+env(safe-area-inset-bottom))]"} ${gap}`}>
          <div className="-mb-4 flex justify-end">
            <button ref={fechar} type="button" onClick={onFechar} aria-label="Fechar" className="-m-2 p-2">
              <Icon name="fechar" size={24} />
            </button>
          </div>
          {titulo && <h2 className="text-2xl font-semibold">{titulo}</h2>}
          {children}
        </div>
        {rodape && <div className="flex-none border-t border-divisoria/20 bg-white px-4 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))]">{rodape}</div>}
      </div>
    </>
  );
}

/** Radio visual (círculo) usado nas listas de opção. */
export function Radio({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`size-5 shrink-0 rounded-full border border-muted ${on ? "p-[3px]" : ""}`}>
      {on && <span className="block size-full rounded-full bg-black" />}
    </span>
  );
}

/** Botão laranja de largura total (48px). */
export function BotaoPrincipal({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="h-12 w-full rounded-lg bg-cta text-base font-semibold text-white disabled:rounded disabled:bg-[#e9e9e9] disabled:font-medium disabled:text-[#696969]"
    >
      {children}
    </button>
  );
}

/** Header da tela, fixo no topo ao rolar; a linha embaixo marca onde ele termina. */
export function Header({ titulo, onVoltar }: { titulo: string; onVoltar?: () => void }) {
  return (
    <header className="sticky top-0 z-10 -mx-4 -mb-2 flex items-center gap-2 border-b border-divisoria/20 bg-white px-4 pt-[calc(16px+env(safe-area-inset-top))] pb-2">
      {onVoltar ? (
        <button type="button" onClick={onVoltar} aria-label="Voltar"><Icon name="voltar" size={40} /></button>
      ) : (
        <span className="size-10" aria-hidden />
      )}
      <h1 className="flex-1 text-center text-base leading-6 font-normal text-header">{titulo}</h1>
      <span className="size-10 shrink-0" aria-hidden />
    </header>
  );
}
