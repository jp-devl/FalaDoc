import { useEffect } from "react";

/**
 * Adiciona uma animação sutil quando o elemento entra na viewport.
 * O conteúdo já é renderizado visível pelo CSS: este hook é apenas um
 * progressive enhancement e nunca esconde seções.
 */
export function useScrollReveal() {
  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const elementos = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!elementos.length) return;

    const observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("is-revealing");
          observer.unobserve(entrada.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );

    elementos.forEach((elemento) => observer.observe(elemento));

    return () => observer.disconnect();
  }, []);
}
