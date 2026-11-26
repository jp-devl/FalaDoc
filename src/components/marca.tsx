import { cn } from "@/lib/utils";

/**
 * Marca FalaDoc — mascote oficial ao lado do wordmark.
 * O símbolo usa o PNG recortado do mascote e acompanha o tema por CSS.
 */
export function Marca({
  className,
  tamanho = "md",
  tagline = false,
}: {
  className?: string;
  tamanho?: "sm" | "md" | "lg";
  tagline?: boolean;
}) {
  const tamanhos = {
    sm: {
      texto: "text-xl min-[920px]:text-[2.125rem]",
      icone: "size-8 min-[920px]:size-12",
      gap: "gap-2 min-[920px]:gap-9",
    },
    md: {
      texto: "text-[1.75rem] sm:text-[2.25rem]",
      icone: "size-10 sm:size-[3.25rem]",
      gap: "gap-2.5 sm:gap-4",
    },
    lg: {
      texto: "text-4xl sm:text-5xl",
      icone: "size-14 sm:size-16",
      gap: "gap-3.5",
    },
  } as const;
  const t = tamanhos[tamanho];

  return (
    <span
      role="img"
      aria-label="FalaDoc"
      className={cn("faladoc-marca inline-flex shrink-0 flex-col whitespace-nowrap", className)}
    >
      <span className={cn("inline-flex items-center", t.gap)}>
        <SimboloFalaDoc className={cn("faladoc-simbolo shrink-0", t.icone)} />
        <span
          className={cn(
            "font-heading font-extrabold leading-none tracking-[-0.055em] text-foreground",
            t.texto,
          )}
        >
          <span aria-hidden>Fala</span>
          <span aria-hidden className="faladoc-doc">
            Doc
          </span>
        </span>
      </span>
      {tagline && (
        <span className="mt-1.5 pl-0.5 text-[0.62em] font-medium leading-none text-muted-foreground">
          Sua voz preenche. O original permanece.
        </span>
      )}
    </span>
  );
}

/** Símbolo principal: mascote oficial FalaDoc recortado do arquivo de referência. */
export function SimboloFalaDoc({ className }: { className?: string }) {
  return (
    <img
      src="/mascote-faladoc.png"
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn("object-contain", className)}
    />
  );
}
