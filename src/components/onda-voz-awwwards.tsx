import { useEffect, useRef } from "react";

interface OndaVozAwwardsProps {
  energia?: number;
  ativa?: boolean;
}

/**
 * Onda sonora 2D do dropzone: três camadas suaves, sem WebGL e sem bloquear
 * o upload. As cores são os tokens oficiais #009AFF, #0074FF e #FF7A00.
 */
export function OndaVozAwwards({ energia = 0.65, ativa = false }: OndaVozAwwardsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const energiaRef = useRef(energia);
  const redesenharRef = useRef<() => void>(() => {});

  useEffect(() => {
    energiaRef.current = ativa ? Math.max(energia, 1.8) : energia;
    redesenharRef.current();
  }, [energia, ativa]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const contexto = canvas?.getContext("2d");
    if (!canvas || !contexto) return;

    const consultaMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    let movimentoReduzido = consultaMovimento.matches;
    let frame = 0;
    let fase = 0;

    const redimensionar = () => {
      const pai = canvas.parentElement;
      if (!pai) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(pai.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(pai.clientHeight * dpr));
      contexto.setTransform(dpr, 0, 0, dpr, 0, 0);
      redesenharRef.current();
    };

    const camadas = [
      { freq: 0.011, velocidade: 0.028, amp: 14, cor: "rgba(0, 154, 255, 0.28)", largura: 2.2 },
      { freq: 0.017, velocidade: -0.021, amp: 10, cor: "rgba(255, 122, 0, 0.22)", largura: 1.8 },
      { freq: 0.024, velocidade: 0.036, amp: 7, cor: "rgba(0, 116, 255, 0.18)", largura: 1.4 },
    ];

    const desenhar = (estatico = false) => {
      const pai = canvas.parentElement;
      if (!pai) return;
      const largura = pai.clientWidth;
      const altura = pai.clientHeight;
      if (!largura || !altura) return;

      contexto.clearRect(0, 0, largura, altura);

      camadas.forEach((camada, indice) => {
        contexto.beginPath();
        contexto.strokeStyle = camada.cor;
        contexto.lineWidth = camada.largura;

        const baseY = altura * (0.78 + indice * 0.04);
        for (let x = 0; x <= largura; x += 5) {
          const normX = x / largura;
          const envelope = Math.sin(normX * Math.PI);
          const onda =
            Math.sin(x * camada.freq + fase + indice * 1.3) *
            camada.amp *
            energiaRef.current *
            envelope;
          const y = baseY + onda;
          if (x === 0) contexto.moveTo(x, y);
          else contexto.lineTo(x, y);
        }
        contexto.stroke();
      });

      if (!estatico) fase += 0.032;
    };

    const animar = () => {
      if (!document.hidden) desenhar();
      frame = window.requestAnimationFrame(animar);
    };

    const sincronizar = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      if (movimentoReduzido) {
        fase = 0;
        desenhar(true);
      } else {
        animar();
      }
    };

    const aoMudarMovimento = (evento: MediaQueryListEvent) => {
      movimentoReduzido = evento.matches;
      sincronizar();
    };

    redesenharRef.current = () => desenhar(true);
    redimensionar();
    window.addEventListener("resize", redimensionar);
    consultaMovimento.addEventListener("change", aoMudarMovimento);
    sincronizar();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", redimensionar);
      consultaMovimento.removeEventListener("change", aoMudarMovimento);
      redesenharRef.current = () => {};
    };
  }, []);

  return (
    <canvas
      id="voice-wave-canvas"
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity: 0.85,
        zIndex: 1,
      }}
    />
  );
}
