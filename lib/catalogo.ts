/**
 * Catálogo, carrinho e regras de preço do protótipo "Compra avulsa".
 * Preços e faixas são o mock do Figma: substituir pela API/regra de negócio antes de produção.
 * Valores sempre em centavos para não acumular erro de ponto flutuante.
 */

/**
 * Filtros da galeria (Figma 242:1271). null = sem filtro: tudo, na ordem de vendas (destaques).
 * "promo" = Promoções (combos com selo verde de % OFF); "consulta" e "combo" vêm do "Filtrar por".
 */
export type Filtro = "promo" | "consulta" | "combo";

export type Pacote = {
  id: string;
  /** Rótulo do tipo ("COMBO"). Com tag: combo com desconto fixo; sem tag: consulta avulsa. */
  tag?: string;
  /** Nome comercial do combo (ex.: "Terapia em dia"): tag do topo no Comprar agora e nome acessível. */
  nome?: string;
  /**
   * Consultas incluídas em 1 unidade, uma por linha (o card reserva sempre duas linhas).
   * Pacotes: "<n> <Especialidade>". Individuais: só o nome. Fixas: não mudam com a quantidade no carrinho.
   */
  linhas: [string] | [string, string];
  precoDeCentavos: number;
  /** Preço com desconto fixo (pacotes de campanha). Individuais usam as FAIXAS. */
  precoPorCentavos: number;
};

/** Quantidade por id de pacote. Um id ausente equivale a zero. */
export type Itens = Readonly<Record<string, number>>;

export type Pessoa = { id: string; nome: string; tipo: "Titular" | "Dependente" };

/** Dados fictícios. */
export const PESSOAS: readonly Pessoa[] = [
  { id: "titular", nome: "Guilherme Marques", tipo: "Titular" },
  { id: "dep-1", nome: "Lucas Almeida", tipo: "Dependente" },
  { id: "dep-2", nome: "Vanessa Camargo", tipo: "Dependente" },
  { id: "dep-3", nome: "Antonio Oliveira", tipo: "Dependente" },
];

/**
 * Ordem da vitrine pelo volume de vendas: 1º a avulsa mais vendida (Nutricionista), 2º o pacote mais vendido
 * (2 Psicologias), depois o resto intercalado. Preços da tabela atual de avulsas e pacotes.
 * A validar: o preço "de" dos pacotes precisa ser um preço de referência real (CDC); hoje ele não bate com a soma das avulsas.
 */
export const PACOTES: readonly Pacote[] = [
  { id: "nutricionista", linhas: ["Nutricionista"], precoDeCentavos: 5990, precoPorCentavos: 5990 },
  { id: "terapia-em-dia", tag: "COMBO", nome: "Terapia em dia", linhas: ["2 Psicologias"], precoDeCentavos: 19980, precoPorCentavos: 9990 },
  { id: "psiquiatria", linhas: ["Psiquiatria"], precoDeCentavos: 18890, precoPorCentavos: 18890 },
  { id: "psicologia", linhas: ["Psicologia"], precoDeCentavos: 4990, precoPorCentavos: 4990 },
  { id: "clinico-geral", linhas: ["Clínico geral"], precoDeCentavos: 4990, precoPorCentavos: 4990 },
  { id: "especialista", linhas: ["Especialista"], precoDeCentavos: 11997, precoPorCentavos: 11997 },
  { id: "mental", tag: "COMBO", nome: "Mente Intensivo", linhas: ["1 Psiquiatria", "2 Psicologias"], precoDeCentavos: 40967, precoPorCentavos: 24990 },
  { id: "equilibrio", tag: "COMBO", nome: "Equilíbrio Metabólico", linhas: ["1 Endócrino", "1 Nutri"], precoDeCentavos: 21039, precoPorCentavos: 15990 },
  { id: "check-up", tag: "COMBO", nome: "Check-up Nutri", linhas: ["1 Clínico geral", "1 Nutri"], precoDeCentavos: 16980, precoPorCentavos: 8490 },
];

export const pacotePorId = (id: string) => PACOTES.find((p) => p.id === id);
export const ehIndividual = (p: Pacote) => !p.tag;
/** Nome acessível do item: vários combos têm a mesma tag ("COMBO"), então o nome lista as consultas. */
export const nomeItem = (p: Pacote) => (p.tag ? `${p.nome ?? "Combo"}: ${p.linhas.join(" e ")}` : p.linhas[0]);
/** Rótulo de tipo mostrado nos cards: "CONSULTA" (avulsa, laranja) ou o rótulo do combo (roxo). */
export const rotuloTipo = (p: Pacote) => p.tag ?? "CONSULTA";
/** Quantas consultas vieram de pacotes e quantas de avulsas. Define a cor das cartas da tela de conclusão. */
export function consultasPorTipo(itens: Itens, pacotes: readonly Pacote[] = PACOTES): { pacote: number; avulsa: number } {
  const porId = new Map(pacotes.map((p) => [p.id, p]));
  const total = { pacote: 0, avulsa: 0 };
  for (const [id, qtd] of Object.entries(itens)) {
    const p = porId.get(id);
    if (!p || !Number.isInteger(qtd) || qtd <= 0) continue;
    const n = p.linhas.reduce((t, l) => t + (Number(/^(\d+)\s/.exec(l.trim())?.[1]) || 1), 0) * qtd;
    total[p.tag ? "pacote" : "avulsa"] += n;
  }
  return total;
}

/** Desconto progressivo das consultas individuais: [consultas, % de desconto]. Contado por item. */
export const FAIXAS: readonly (readonly [number, number])[] = [
  [2, 15],
  [4, 20],
  [6, 25],
  [8, 30],
];

export function descontoIndividual(qtd: number): number {
  return FAIXAS.reduce((pct, [min, p]) => (qtd >= min ? p : pct), 0);
}

/** Próxima faixa ainda não atingida, ou undefined se já está na máxima. */
export function proximaFaixa(qtd: number): { faltam: number; pct: number } | undefined {
  const f = FAIXAS.find(([min]) => qtd < min);
  return f ? { faltam: f[0] - qtd, pct: f[1] } : undefined;
}

/** Percentual exibido no selo do pacote (0 quando não há desconto). */
export function percentualDesconto(p: Pacote, qtd = 1): number {
  if (ehIndividual(p)) return descontoIndividual(qtd);
  if (p.precoDeCentavos <= 0 || p.precoPorCentavos >= p.precoDeCentavos) return 0;
  return Math.round((1 - p.precoPorCentavos / p.precoDeCentavos) * 100);
}

/**
 * Preço por consulta avulsa já com o desconto da faixa, arredondado ao centavo (meio para cima).
 * O total é esse preço × quantidade, para a conta na tela sempre fechar (ex.: 2 × R$ 50,92 = R$ 101,84).
 * A validar com Pagamentos: o valor cobrado precisa ser igual ao mostrado.
 */
export function precoUnitario(p: Pacote, qtd: number): number {
  if (!ehIndividual(p)) return p.precoPorCentavos;
  return Math.round((p.precoDeCentavos * (100 - descontoIndividual(qtd))) / 100);
}

/** Preço de uma linha do carrinho (item × quantidade). */
export function precoItem(p: Pacote, qtd: number): { deCentavos: number; porCentavos: number } {
  return { deCentavos: p.precoDeCentavos * qtd, porCentavos: precoUnitario(p, qtd) * qtd };
}

/**
 * Preço exibido no item ("Original" riscado e o valor em destaque): consulta avulsa mostra o preço por consulta;
 * combo mostra o preço do combo × quantidade.
 */
export function precoExibido(p: Pacote, qtd: number): { deCentavos: number; porCentavos: number } {
  return ehIndividual(p) ? { deCentavos: p.precoDeCentavos, porCentavos: precoUnitario(p, qtd) } : precoItem(p, qtd);
}

/** null = sem filtro (tudo); Promoções = combos com desconto; Consulta = avulsas; Combo = com tag. */
export function filtrar(pacotes: readonly Pacote[], filtro: Filtro | null): Pacote[] {
  if (filtro === "promo") return pacotes.filter((p) => !!p.tag && percentualDesconto(p) > 0);
  if (filtro === "consulta") return pacotes.filter((p) => !p.tag);
  if (filtro === "combo") return pacotes.filter((p) => !!p.tag);
  return [...pacotes];
}

export const LIMITE_POR_PACOTE = 10;

export function adicionar(itens: Itens, id: string): Itens {
  const atual = itens[id] ?? 0;
  if (atual >= LIMITE_POR_PACOTE) return itens;
  return { ...itens, [id]: atual + 1 };
}

/** Tira uma unidade; com 1 unidade, remove o pacote. */
export function diminuir(itens: Itens, id: string): Itens {
  const atual = itens[id] ?? 0;
  if (atual <= 1) return remover(itens, id);
  return { ...itens, [id]: atual - 1 };
}

/** Remove o item inteiro do carrinho (lixeira, "Limpar" e "Remover"). */
export function remover(itens: Itens, id: string): Itens {
  if (!(id in itens)) return itens;
  const { [id]: _removido, ...resto } = itens;
  return resto;
}

export type Resumo = { quantidade: number; totalDeCentavos: number; totalPorCentavos: number };

/** Ignora ids que não existem no catálogo e quantidades inválidas. */
export function resumo(itens: Itens, pacotes: readonly Pacote[] = PACOTES): Resumo {
  const porId = new Map(pacotes.map((p) => [p.id, p]));
  return Object.entries(itens).reduce<Resumo>(
    (acc, [id, qtd]) => {
      const p = porId.get(id);
      if (!p || !Number.isInteger(qtd) || qtd <= 0) return acc;
      const v = precoItem(p, qtd);
      return {
        quantidade: acc.quantidade + qtd,
        totalDeCentavos: acc.totalDeCentavos + v.deCentavos,
        totalPorCentavos: acc.totalPorCentavos + v.porCentavos,
      };
    },
    { quantidade: 0, totalDeCentavos: 0, totalPorCentavos: 0 },
  );
}

const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Ex.: 5000 → "R$ 50,00" (com espaço comum, não o não separável do Intl). */
export function formatarBRL(centavos: number): string {
  return fmt.format(centavos / 100).replace(/ /g, " ");
}

export const rotuloItens = (n: number) => `${n} ${n === 1 ? "Item" : "Itens"}`;

/**
 * Consultas compradas agrupadas por especialidade (tela "Pagamento concluído").
 * Ex.: Check-up + 2× Psicologia → [["Clínico geral", 1], ["Nutri", 1], ["Psicologia", 2]].
 * As linhas do catálogo seguem o formato "<n> <Especialidade>" (plural com "s" quando n > 1); sem número, conta 1.
 */
export function consultasPorEspecialidade(itens: Itens, pacotes: readonly Pacote[] = PACOTES): [string, number][] {
  const porId = new Map(pacotes.map((p) => [p.id, p]));
  const total = new Map<string, number>();
  for (const [id, qtd] of Object.entries(itens)) {
    const p = porId.get(id);
    if (!p || !Number.isInteger(qtd) || qtd <= 0) continue;
    for (const linha of p.linhas) {
      const m = /^(\d+)\s+(.+)$/.exec(linha.trim());
      const n = m ? Number(m[1]) : 1;
      const nome = m ? (n > 1 ? m[2].replace(/s$/, "") : m[2]) : linha.trim();
      total.set(nome, (total.get(nome) ?? 0) + n * qtd);
    }
  }
  return [...total];
}

export const rotuloSessoes = (n: number) => `${n} ${n === 1 ? "sessão" : "sessões"}`;

