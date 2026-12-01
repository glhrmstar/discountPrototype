"use client";

import { useEffect, useRef, useState } from "react";
import { BarraInferior, BotaoVerCarrinho, Header, SeloItem, Stepper, Totais } from "@/components/ui";
import { PACOTES, filtrar, formatarBRL, nomeItem, precoItem, resumo, rotuloTipo, type Filtro, type Itens, type Pacote } from "@/lib/catalogo";

export type AcoesItem = {
  /** "Comprar agora": abre a compra imediata só deste item, sem mexer no carrinho. */
  onComprarAgora: (id: string) => void;
  /** "Adicionar item" e "+": coloca no carrinho. */
  onMais: (id: string) => void;
  onMenos: (id: string) => void;
  onRemover: (id: string) => void;
};

type Props = AcoesItem & {
  itens: Itens;
  /** null = sem filtro: galeria na ordem padrão (destaques). */
  filtro: Filtro | null;
  onFiltro: (f: Filtro | null) => void;
  onVoltar: () => void;
  onCarrinho: () => void;
};

/** Opções do "Filtrar por", com a cor do tipo. */
const TIPOS: { id: Filtro; rotulo: string; cor: string }[] = [
  { id: "consulta", rotulo: "Consulta", cor: "#ffc992" },
  { id: "combo", rotulo: "Combo", cor: "#ebd7fe" },
];

/** Degradês por tipo: laranja = consulta avulsa, roxo = combo (mesmas paradas). */
export const degrade = (combo: boolean, angulo = 165.76) =>
  `linear-gradient(${angulo}deg,${combo ? "#f8f1ff" : "#fff5e7"} 33.39%,${combo ? "#ebd7fe" : "#ffc992"} 150.93%)`;

const chip = (on: boolean) =>
  `flex items-center justify-center gap-2.5 rounded-full border bg-white p-2.5 text-xs whitespace-nowrap ${on ? "border-black" : "border-[#dcdcdc]"}`;

/** Telas 3 e 5 — "Comprar consulta" (galeria, Figma 242:1263) e item adicionado com barra do carrinho. */
export default function CatalogScreen({ itens, filtro, onFiltro, onVoltar, onCarrinho, ...acoes }: Props) {
  const lista = filtrar(PACOTES, filtro);
  const total = resumo(itens);
  const [aberto, setAberto] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const tipo = TIPOS.find((t) => t.id === filtro);

  /* fecha a lista do "Filtrar por" ao tocar fora ou com Esc */
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  return (
    <div className={`flex flex-col gap-6 px-4 leading-[normal] ${total.quantidade ? "pb-[calc(110px+env(safe-area-inset-bottom))]" : "pb-[calc(24px+env(safe-area-inset-bottom))]"}`}>
      <Header titulo="Comprar consulta" onVoltar={onVoltar} />
      <h2 className="text-2xl font-semibold">Selecione as consultas que deseja comprar</h2>

      {/*
        A galeria já abre na ordem padrão (destaques); os filtros são Promoções e "Filtrar por" (Consulta ou Combo).
        Filtro ativo: borda preta e um X ao lado para desmarcar e voltar à galeria padrão.
      */}
      <div className="flex gap-2" role="group" aria-label="Filtros">
        {filtro === "promo" ? (
          <ChipAtivo rotulo="Promoções" onLimpar={() => onFiltro(null)} />
        ) : (
          <button type="button" aria-pressed={false} onClick={() => onFiltro("promo")} className={chip(false)}>Promoções</button>
        )}
        <div ref={menu} className="relative">
          {tipo ? (
            <ChipAtivo rotulo={tipo.rotulo} onAbrir={() => setAberto((a) => !a)} aberto={aberto} onLimpar={() => { setAberto(false); onFiltro(null); }} />
          ) : (
            <button type="button" aria-haspopup="listbox" aria-expanded={aberto} onClick={() => setAberto((a) => !a)} className={chip(false)}>
              Filtrar por
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M3 6l5 5 5-5" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          {aberto && (
            <div role="listbox" aria-label="Filtrar por" className="absolute top-[calc(100%+8px)] left-0 z-10 flex min-w-40 flex-col rounded-xl border border-[#dcdcdc] bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,.08)]">
              {TIPOS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="option"
                  aria-selected={filtro === t.id}
                  onClick={() => {
                    /* tocar de novo no tipo marcado desmarca */
                    onFiltro(filtro === t.id ? null : t.id);
                    setAberto(false);
                  }}
                  className={`flex items-center gap-2 rounded-lg p-3 text-left text-sm ${filtro === t.id ? "font-semibold" : ""}`}
                >
                  <span aria-hidden className="size-3 shrink-0 rounded" style={{ background: t.cor }} />
                  {t.rotulo}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-x-2 gap-y-6">
        {lista.map((p) => (
          <li key={p.id} className="self-start">
            <PacoteCard pacote={p} qtd={itens[p.id] ?? 0} {...acoes} />
          </li>
        ))}
      </ul>
      {lista.length === 0 && <p className="text-center text-sm text-muted">Nenhuma consulta neste filtro.</p>}

      {total.quantidade > 0 && (
        <BarraInferior>
          <Totais itens={itens} acao={<BotaoVerCarrinho onClick={onCarrinho} />} />
        </BarraInferior>
      )}
    </div>
  );
}

/**
 * Chip de filtro ativo: borda preta e um X para desmarcar. O rótulo e o X são botões separados
 * (um botão não pode ficar dentro do outro); no "Filtrar por", o rótulo reabre a lista.
 */
function ChipAtivo({ rotulo, onLimpar, onAbrir, aberto }: { rotulo: string; onLimpar: () => void; onAbrir?: () => void; aberto?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 rounded-full border border-black bg-white py-2.5 pr-2.5 pl-2.5 text-xs whitespace-nowrap">
      {onAbrir ? (
        <button type="button" aria-haspopup="listbox" aria-expanded={aberto} aria-label={`Filtrar por: ${rotulo}`} onClick={onAbrir}>{rotulo}</button>
      ) : (
        <span aria-current="true">{rotulo}</span>
      )}
      <button type="button" onClick={onLimpar} aria-label={`Limpar filtro ${rotulo}`} className="-m-1 grid place-items-center p-1">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M4 4l8 8M12 4l-8 8" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </span>
  );
}

type CardProps = AcoesItem & { pacote: Pacote; qtd: number; className?: string };

/**
 * Card da galeria (também usado em "Compre também"), Figma 246:2149 / 246:2169:
 * topo de 103px com o tipo e as consultas; embaixo o preço com o selo e as ações.
 */
export function PacoteCard({ pacote: p, qtd, onComprarAgora, onMais, onMenos, onRemover, className = "" }: CardProps) {
  const un = precoItem(p, 1);
  const nome = nomeItem(p);
  return (
    <article aria-label={nome} className={`flex flex-col overflow-hidden rounded-xl border border-[#c5c5c5] bg-white ${className}`}>
      <div className={`flex h-[103px] flex-col gap-3 p-3 ${p.tag ? "text-roxo" : "text-wine"}`} style={{ background: degrade(!!p.tag) }}>
        <span className="text-[10px] font-bold whitespace-nowrap">{rotuloTipo(p)}</span>
        {/* consultas centralizadas no espaço abaixo do tipo */}
        <div className="flex flex-1 flex-col justify-center gap-1 text-xl leading-[normal]">
          {p.linhas.map((l) => <span key={l}>{l}</span>)}
        </div>
      </div>
      <div className="flex flex-col gap-4 p-3">
        {/*
          Altura igual em todos os cards: selo (12px) sempre em cima do preço, e a linha do preço riscado
          fica reservada mesmo sem desconto. Riscado e preço a 4px um do outro.
        */}
        <div className="flex flex-col items-start gap-2">
          <SeloItem pacote={p} />
          <div className="flex flex-col gap-1 leading-none whitespace-nowrap">
            <s className={`text-xs text-muted ${un.deCentavos > un.porCentavos ? "" : "invisible"}`} aria-hidden={un.deCentavos <= un.porCentavos}>
              {formatarBRL(un.deCentavos)}
            </s>
            <span className="text-base font-semibold text-black">{formatarBRL(un.porCentavos)}</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => onComprarAgora(p.id)} className="flex h-10 w-full items-center justify-center rounded-lg bg-cta px-4 text-sm font-medium whitespace-nowrap text-white">
            Comprar agora
          </button>
          {qtd > 0 ? (
            <Stepper laranja qtd={qtd} nome={nome} onMais={() => onMais(p.id)} onMenos={() => onMenos(p.id)} onRemover={() => onRemover(p.id)} className="border border-[#dcdcdc]" />
          ) : (
            <button type="button" onClick={() => onMais(p.id)} className="flex h-10 w-full items-center justify-center rounded-lg border border-muted bg-white px-4 text-sm font-medium whitespace-nowrap text-black">
              Adicionar item
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
