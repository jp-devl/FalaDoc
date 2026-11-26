import { useEffect } from "react";

type Fase = "arquivo" | "voz" | "preenchimento" | "resultado" | "final";

export type EventoHistoria = CustomEvent<{
  fase: Fase;
  progresso: number;
  global: number;
  reduzido: boolean;
}>;

const ROTULOS: Record<Fase, string> = {
  arquivo: "01 / O arquivo chega",
  voz: "02 / A voz conecta",
  preenchimento: "03 / Os campos acendem",
  resultado: "04 / A estrutura permanece",
  final: "05 / Pronto para usar",
};

const ETAPAS: Record<Fase, string> = {
  arquivo: "arquivo",
  voz: "voz",
  preenchimento: "voz",
  resultado: "resultado",
  final: "resultado",
};

const NAV_ATIVA: Partial<Record<Fase, string>> = {
  preenchimento: "como-funciona",
  resultado: "recursos",
};

function limitar(valor: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, valor));
}

/**
 * Conduz a narrativa visual por scroll sem bibliotecas externas.
 * Apenas escreve variáveis CSS/classes e emite um evento para a cena Three.js;
 * o conteúdo continua renderizado e legível mesmo sem JavaScript.
 */
export function useScrollStory() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>("[data-story-root]");
    if (!raiz) return;

    const secoes = Array.from(document.querySelectorAll<HTMLElement>("[data-story-section]"));
    if (!secoes.length) return;

    const trilha = document.querySelector<HTMLElement>("[data-story-rail]");
    const consultaMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    const passos = Array.from(document.querySelectorAll<HTMLElement>("[data-story-index]"));
    const linksNav = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-section]"));

    let quadro = 0;
    let faseAtual: Fase | null = null;

    const atualizar = () => {
      quadro = 0;

      const alturaViewport = window.innerHeight || 1;
      let faseVencedora: Fase = "arquivo";
      let progressoVencedor = 0;
      let menorDistancia = Number.POSITIVE_INFINITY;

      secoes.forEach((secao) => {
        const retangulo = secao.getBoundingClientRect();
        const progresso = limitar(
          (alturaViewport - retangulo.top) / (alturaViewport + retangulo.height),
        );

        secao.style.setProperty("--story-progress", progresso.toFixed(3));

        const visivel =
          retangulo.bottom > alturaViewport * 0.18 && retangulo.top < alturaViewport * 0.82;
        if (!visivel) return;

        const distancia =
          Math.abs(retangulo.top + retangulo.height / 2 - alturaViewport / 2) /
          Math.max(alturaViewport, retangulo.height);

        if (distancia < menorDistancia) {
          menorDistancia = distancia;
          faseVencedora = (secao.dataset["storyPhase"] as Fase | undefined) ?? "arquivo";
          progressoVencedor = progresso;
        }
      });

      const alturaTotal = Math.max(document.documentElement.scrollHeight - alturaViewport, 1);
      const global = limitar(window.scrollY / alturaTotal);
      raiz.style.setProperty("--story-global", global.toFixed(3));

      if (faseAtual !== faseVencedora) {
        faseAtual = faseVencedora;
        raiz.dataset["storyPhase"] = faseVencedora;
        raiz.dataset["storyLabel"] = ROTULOS[faseVencedora];
        if (trilha) trilha.dataset["storyLabel"] = ROTULOS[faseVencedora];
      }

      secoes.forEach((secao) => {
        secao.classList.toggle("is-story-active", secao.dataset["storyPhase"] === faseVencedora);
      });

      document.querySelectorAll<HTMLElement>("[data-story-step]").forEach((etapa) => {
        etapa.classList.toggle(
          "is-story-step-active",
          etapa.dataset["storyStep"] === ETAPAS[faseVencedora],
        );
      });

      const secaoNavAtiva = NAV_ATIVA[faseVencedora] ?? null;
      linksNav.forEach((link) => {
        const ativo = link.dataset["navSection"] === secaoNavAtiva;
        link.classList.toggle("is-nav-active", ativo);
        if (ativo) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });

      const passoAtual = Math.min(passos.length - 1, Math.floor(progressoVencedor * passos.length));

      passos.forEach((passo, indice) => {
        passo.classList.toggle(
          "is-story-current",
          faseVencedora === "preenchimento" && passos.length > 0 && indice === passoAtual,
        );
      });

      document.dispatchEvent(
        new CustomEvent("faladoc:story", {
          detail: {
            fase: faseVencedora,
            progresso: progressoVencedor,
            global,
            reduzido: consultaMovimento.matches,
          },
        }),
      );
    };

    const agendar = () => {
      if (!quadro) quadro = window.requestAnimationFrame(atualizar);
    };

    atualizar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    consultaMovimento.addEventListener("change", agendar);

    return () => {
      window.cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      consultaMovimento.removeEventListener("change", agendar);
    };
  }, []);
}
