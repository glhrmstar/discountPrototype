import type { CSSProperties } from "react";
import { Header } from "@/components/ui";

/** Bloco de skeleton com brilho (animação desligada em prefers-reduced-motion). */
function K({ w, h, r = 8, className = "" }: { w: string; h: number; r?: number; className?: string }) {
  const style: CSSProperties = { width: w, height: h, borderRadius: r };
  return <div className={`skl max-w-full flex-none ${className}`} style={style} />;
}

const Col = ({ children, center }: { children: React.ReactNode; center?: boolean }) => (
  <div className={`flex flex-col gap-2 ${center ? "items-center" : ""}`}>{children}</div>
);
const Row = ({ children }: { children: React.ReactNode }) => <div className="flex items-center justify-between gap-3">{children}</div>;

export type TelaComSkeleton = "home" | "catalogo" | "carrinho" | "pix";

/** Skeleton de cada tela enquanto o protótipo simula a busca de dados (~700 ms). */
export default function Skeleton({ tela }: { tela: TelaComSkeleton }) {
  if (tela === "home")
    return (
      <div aria-busy="true" aria-label="Carregando" className="flex flex-col gap-6 px-4 pt-[calc(16px+env(safe-area-inset-top))]">
        <Row><Col><K w="110px" h={22} /><K w="150px" h={22} /></Col><K w="112px" h={34} /></Row>
        <K w="100%" h={108} r={16} />
        <Col><K w="170px" h={18} /><K w="100%" h={172} r={16} /></Col>
        <K w="100%" h={162} r={12} />
        <K w="100%" h={150} r={12} />
      </div>
    );
  if (tela === "catalogo")
    return (
      <div aria-busy="true" aria-label="Carregando" className="flex flex-col gap-6 px-4">
        <Header titulo="Comprar consulta" />
        <Col><K w="88%" h={26} /><K w="62%" h={26} /></Col>
        <div className="flex gap-2"><K w="83px" h={37} r={999} /><K w="87px" h={37} r={999} /><K w="104px" h={37} r={999} /></div>
        <div className="grid grid-cols-2 gap-x-2 gap-y-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-4 rounded-xl bg-[#f7f8fa] p-3">
              <K w="45%" h={10} />
              <K w="75%" h={22} className="my-5" />
              <Row><K w="50%" h={16} /><K w="56px" h={18} r={999} /></Row>
              <Col><K w="100%" h={40} /><K w="100%" h={40} /></Col>
            </div>
          ))}
        </div>
      </div>
    );
  if (tela === "carrinho")
    return (
      <div aria-busy="true" aria-label="Carregando" className="flex flex-col gap-8 px-4">
        <Header titulo="Revisar carrinho" />
        <div className="flex flex-col gap-8 border-b border-[#dcdcdc] pb-8">
          {[0, 1].map((i) => (
            <div key={i} className={`flex flex-col gap-6 ${i ? "border-t border-[#dcdcdc] pt-8" : ""}`}>
              <div className="flex items-center gap-3">
                <K w="32px" h={54} r={12} />
                <div className="flex flex-1"><K w="60%" h={20} /></div>
                <K w="80px" h={23} r={999} />
              </div>
              <Col><K w="120px" h={14} /><K w="90px" h={20} /></Col>
              <Row><K w="53px" h={15} /><K w="116px" h={40} /></Row>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-4">
          <K w="190px" h={18} />
          <div className="flex flex-col overflow-hidden rounded-xl border border-[#dcdcdc]">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`flex h-12 items-center gap-3 px-3 ${i ? "border-t border-[#dcdcdc]" : ""}`}>
                <K w="24px" h={24} r={999} /><K w="45%" h={16} /><span className="flex-1" /><K w="20px" h={20} r={999} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  return (
    <div aria-busy="true" aria-label="Carregando" className="flex flex-col px-4">
      <Header titulo="Aguardando pagamento" />
      <div className="mt-12 flex flex-col items-center gap-8">
        <K w="180px" h={180} r={12} />
        <Col center><K w="140px" h={20} /><K w="190px" h={40} /></Col>
        <Col center><K w="320px" h={20} /><K w="280px" h={20} /><K w="200px" h={20} /></Col>
        <K w="170px" h={20} />
      </div>
    </div>
  );
}
