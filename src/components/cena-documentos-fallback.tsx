import { cn } from "@/lib/utils";

export type VarianteCenaDocumentos = "landing" | "autenticacao" | "autenticacao-mobile";

/**
 * Composição estática usada antes da inicialização do WebGL, quando o
 * navegador não oferece contexto 3D e na versão reduzida do mobile.
 * Todos os elementos são decorativos e não recebem eventos de ponteiro.
 */
export function CenaDocumentosFallback({
  variante = "landing",
  compacto = false,
  className,
}: {
  variante?: VarianteCenaDocumentos;
  compacto?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "cena-fallback pointer-events-none absolute inset-0 overflow-hidden",
        variante !== "landing" ? "cena-fallback--auth" : "cena-fallback--landing",
        compacto && "cena-fallback--compacto",
        className,
      )}
    >
      <span className="cena-fallback-aro" />

      <div className="cena-fallback-papel cena-fallback-papel--secundario">
        <span className="cena-fallback-marca" />
        <span className="cena-fallback-linha" />
        <span className="cena-fallback-linha" />
        <span className="cena-fallback-linha" />
        <span className="cena-fallback-chamada cena-fallback-chamada--laranja" />
      </div>

      <div className="cena-fallback-papel cena-fallback-papel--principal">
        <span className="cena-fallback-marca" />
        <span className="cena-fallback-titulo" />
        <span className="cena-fallback-linha" />
        <span className="cena-fallback-linha" />
        <span className="cena-fallback-linha" />
        <span className="cena-fallback-chamada" />
      </div>

      <div className="cena-fallback-papel cena-fallback-papel--terciario">
        <span className="cena-fallback-marca" />
        <span className="cena-fallback-linha" />
        <span className="cena-fallback-linha" />
        <span className="cena-fallback-chamada" />
      </div>

      <span className="cena-fallback-ponto" />
      <span className="cena-fallback-ponto cena-fallback-ponto--secundario" />
      <span className="cena-fallback-ponto cena-fallback-ponto--laranja" />
    </div>
  );
}
