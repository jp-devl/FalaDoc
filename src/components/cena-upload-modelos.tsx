import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Cena decorativa da área de upload: poucas malhas, uma textura e nenhum evento próprio. */
const AZUL = 0x009aff;
const AZUL_PROFUNDO = 0x0074ff;
const LARANJA = 0xff7a00;

type Recurso = { dispose: () => void };

function limitar(valor: number) {
  return Math.max(-1, Math.min(1, valor));
}

function criarTexturaPagina() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 672;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível para a cena de upload.");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.shadowColor = "rgba(11, 16, 38, 0.14)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(16, 16, 480, 640, 26);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#E9EDF5";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(16, 16, 480, 640, 26);
  ctx.stroke();

  ctx.fillStyle = "#0074FF";
  ctx.beginPath();
  ctx.roundRect(46, 52, 54, 8, 4);
  ctx.fill();

  ctx.fillStyle = "#0B1026";
  ctx.font = "bold 13px Arial";
  ctx.fillText("FALADOC / FORMULÁRIO", 46, 90);
  ctx.font = "bold 30px Arial";
  ctx.fillText("Campos inteligentes", 46, 134, 390);

  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.font = "18px Arial";
  ctx.fillText("Documento preparado para preenchimento por voz", 46, 163, 400);
  ctx.restore();

  ctx.strokeStyle = "#E9EDF5";
  ctx.beginPath();
  ctx.moveTo(46, 186);
  ctx.lineTo(466, 186);
  ctx.stroke();

  ctx.fillStyle = "#F4F6FA";
  ctx.beginPath();
  ctx.roundRect(46, 208, 420, 162, 18);
  ctx.fill();

  ctx.fillStyle = "#009AFF";
  ctx.beginPath();
  ctx.roundRect(70, 232, 7, 52, 3.5);
  ctx.fill();

  ctx.fillStyle = "#0E1430";
  ctx.font = "bold 17px Arial";
  ctx.fillText("Dados do documento", 92, 242);
  ctx.save();
  ctx.fillStyle = "#0B1026";
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.roundRect(92, 262, 302, 10, 5);
  ctx.roundRect(92, 288, 246, 10, 5);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#009AFF";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(70, 326, 178, 26, 8);
  ctx.roundRect(262, 326, 178, 26, 8);
  ctx.stroke();

  ctx.fillStyle = "#FF7A00";
  ctx.beginPath();
  ctx.roundRect(418, 322, 22, 22, 7);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(423, 333);
  ctx.lineTo(427, 337);
  ctx.lineTo(435, 327);
  ctx.stroke();

  ctx.fillStyle = "#E9EDF5";
  [424, 464, 504].forEach((y, index) => {
    ctx.beginPath();
    ctx.roundRect(46, y, index === 2 ? 270 : 420, 12, 6);
    ctx.fill();
  });

  ctx.fillStyle = "#0074FF";
  ctx.beginPath();
  ctx.roundRect(46, 596, 164, 32, 10);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 13px Arial";
  ctx.fillText("PRONTO PARA VOZ", 65, 617);

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

/** Renderizador único, descartado por completo quando o componente sai da tela. */
export default function CenaUploadModelos() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const consultaMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    let movimentoReduzido = consultaMovimento.matches;
    let desmontado = false;
    let animationFrame = 0;
    let emTela = true;
    let mouseX = 0;
    let mouseY = 0;
    let suaveX = 0;
    let suaveY = 0;

    const recursos: Recurso[] = [];
    const registrar = <T extends Recurso>(recurso: T) => {
      recursos.push(recurso);
      return recurso;
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, Math.max(container.clientHeight, 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "absolute inset-0 size-full pointer-events-none";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.opacity = "0";
    renderer.domElement.style.transition = movimentoReduzido ? "none" : "opacity 800ms ease-out";
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(renderer.domElement);

    const mostrarCanvas = () => {
      if (desmontado || renderer.domElement.style.opacity === "1") return;
      renderer.domElement.style.opacity = "1";
    };

    const cena = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0, 7.6);

    cena.add(new THREE.AmbientLight(0xffffff, 1.8));
    const luzAzul = new THREE.DirectionalLight(AZUL, 1.1);
    luzAzul.position.set(-3, 4, 5);
    cena.add(luzAzul);
    const luzMarinha = new THREE.PointLight(AZUL_PROFUNDO, 1.5, 14);
    luzMarinha.position.set(2, -2, 3);
    cena.add(luzMarinha);
    const luzLaranja = new THREE.PointLight(LARANJA, 0.7, 10);
    luzLaranja.position.set(3, 2, 4);
    cena.add(luzLaranja);

    const grupo = new THREE.Group();
    cena.add(grupo);

    const textura = registrar(criarTexturaPagina());
    const configPaginas = [
      {
        x: -1.28,
        y: -0.32,
        z: -0.62,
        largura: 1.34,
        altura: 1.8,
        rotacao: 0.13,
        inclinacao: 0.12,
        fase: 1.2,
        opacidade: 0.8,
      },
      {
        x: 1.32,
        y: 0.3,
        z: -0.78,
        largura: 1.26,
        altura: 1.7,
        rotacao: -0.11,
        inclinacao: -0.1,
        fase: 2.5,
        opacidade: 0.8,
      },
      {
        x: 0.12,
        y: 0,
        z: 0.65,
        largura: 2.15,
        altura: 2.86,
        rotacao: -0.025,
        inclinacao: -0.045,
        fase: 0,
        opacidade: 1,
      },
    ];

    const paginas = configPaginas.map((config) => {
      const geometria = registrar(new THREE.PlaneGeometry(config.largura, config.altura));
      const material = registrar(
        new THREE.MeshBasicMaterial({
          map: textura,
          transparent: true,
          opacity: config.opacidade,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      const malha = new THREE.Mesh(geometria, material);
      malha.position.set(config.x, config.y, config.z);
      malha.rotation.z = config.rotacao;
      malha.rotation.y = config.inclinacao;
      grupo.add(malha);
      return { ...config, malha };
    });

    const campos: Array<{ malha: THREE.Mesh; material: THREE.MeshStandardMaterial; y: number }> =
      [];
    const configCampos = [
      { x: -0.56, y: -0.55, largura: 0.52, altura: 0.055, laranja: false },
      { x: 0.06, y: -0.72, largura: 0.34, altura: 0.055, laranja: false },
      { x: 0.83, y: 0.14, largura: 0.16, altura: 0.16, laranja: true },
    ];

    configCampos.forEach((config) => {
      const geometria = registrar(new THREE.PlaneGeometry(config.largura, config.altura));
      const material = registrar(
        new THREE.MeshStandardMaterial({
          color: config.laranja ? LARANJA : AZUL_PROFUNDO,
          emissive: config.laranja ? LARANJA : AZUL_PROFUNDO,
          emissiveIntensity: 0.35,
          roughness: 0.5,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
        }),
      );
      const malha = new THREE.Mesh(geometria, material);
      malha.position.set(config.x, config.y, 0.96);
      grupo.add(malha);
      campos.push({ malha, material, y: config.y });
    });

    const relogio = new THREE.Timer();
    relogio.connect(document);
    const inicio = relogio.getElapsed();

    const atualizarCena = (tempo: number, entrada: number, movX: number, movY: number) => {
      grupo.scale.setScalar(0.94 + 0.06 * entrada);
      grupo.position.y = -0.06 * (1 - entrada) + Math.sin(tempo * 0.32) * 0.04;
      grupo.rotation.y = movX * 0.025 + Math.sin(tempo * 0.2) * 0.012;
      grupo.rotation.x = -movY * 0.018 + Math.sin(tempo * 0.17) * 0.007;

      paginas.forEach((pagina) => {
        pagina.malha.position.y = pagina.y + Math.sin(tempo * 0.38 + pagina.fase) * 0.035;
        pagina.malha.position.z = pagina.z + Math.sin(tempo * 0.26 + pagina.fase) * 0.05;
        pagina.malha.rotation.z = pagina.rotacao + Math.sin(tempo * 0.22 + pagina.fase) * 0.005;
      });

      campos.forEach((campo, index) => {
        campo.malha.position.y = campo.y + Math.sin(tempo * 0.42 + index * 0.9) * 0.016;
      });
    };

    const renderizarEstatico = () => {
      atualizarCena(0, 1, 0, 0);
      renderer.render(cena, camera);
      mostrarCanvas();
    };

    const configurarViewport = () => {
      const largura = container.clientWidth;
      const altura = container.clientHeight;
      if (!largura || !altura) return;
      camera.aspect = largura / altura;
      camera.updateProjectionMatrix();
      renderer.setSize(largura, altura);
      if (!animationFrame) renderizarEstatico();
    };

    const aplicarTema = () => {
      const escuro = document.documentElement.classList.contains("dark");
      campos.forEach((campo, index) => {
        const cor = index === 2 ? LARANJA : escuro ? AZUL : AZUL_PROFUNDO;
        campo.material.color.setHex(cor);
        campo.material.emissive.setHex(cor);
      });
      luzAzul.color.setHex(escuro ? AZUL : AZUL_PROFUNDO);
      if (!animationFrame) renderizarEstatico();
    };

    aplicarTema();

    const animar = (timestamp: number) => {
      relogio.update(timestamp);
      const tempo = relogio.getElapsed();
      const bruto = Math.min(1, (tempo - inicio) / 1.1);
      const entrada = 1 - Math.pow(1 - bruto, 3);

      suaveX += (mouseX - suaveX) * 0.018;
      suaveY += (mouseY - suaveY) * 0.018;

      atualizarCena(tempo, entrada, suaveX, suaveY);
      renderer.render(cena, camera);
      mostrarCanvas();
      animationFrame = window.requestAnimationFrame(animar);
    };

    const deveAnimar = () => !movimentoReduzido && emTela && !document.hidden;

    const sincronizarAnimacao = () => {
      if (deveAnimar()) {
        if (!animationFrame) animar(performance.now());
      } else {
        if (animationFrame) {
          window.cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        }
        if (!document.hidden) renderizarEstatico();
      }
    };

    /* O ponteiro é lido na janela: a cena nunca intercepta cliques do upload. */
    const aoMoverPonteiro = (evento: PointerEvent) => {
      if (evento.pointerType === "touch" || movimentoReduzido) return;
      const limites = container.getBoundingClientRect();
      if (!limites.width || !limites.height) return;
      mouseX = limitar(((evento.clientX - limites.left) / limites.width - 0.5) * 2);
      mouseY = limitar(((evento.clientY - limites.top) / limites.height - 0.5) * 2);
    };

    const aoSairPonteiro = () => {
      mouseX = 0;
      mouseY = 0;
    };

    const observadorTema = new MutationObserver(aplicarTema);
    observadorTema.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const observadorVisibilidade = new IntersectionObserver(
      (entradas) => {
        emTela = entradas[0]?.isIntersecting ?? true;
        sincronizarAnimacao();
      },
      { rootMargin: "80px" },
    );
    observadorVisibilidade.observe(container);

    const aoMudarVisibilidade = () => sincronizarAnimacao();
    const aoMudarMovimento = (evento: MediaQueryListEvent) => {
      movimentoReduzido = evento.matches;
      renderer.domElement.style.transition = movimentoReduzido ? "none" : "opacity 800ms ease-out";
      aoSairPonteiro();
      sincronizarAnimacao();
    };
    const aoPerderContexto = (evento: Event) => {
      evento.preventDefault();
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
      renderer.domElement.style.opacity = "0";
    };

    configurarViewport();
    window.addEventListener("pointermove", aoMoverPonteiro, { passive: true });
    window.addEventListener("blur", aoSairPonteiro);
    window.addEventListener("resize", configurarViewport);
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    consultaMovimento.addEventListener("change", aoMudarMovimento);
    renderer.domElement.addEventListener("webglcontextlost", aoPerderContexto);
    sincronizarAnimacao();

    return () => {
      desmontado = true;
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      observadorTema.disconnect();
      observadorVisibilidade.disconnect();
      window.removeEventListener("pointermove", aoMoverPonteiro);
      window.removeEventListener("blur", aoSairPonteiro);
      window.removeEventListener("resize", configurarViewport);
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
      consultaMovimento.removeEventListener("change", aoMudarMovimento);
      renderer.domElement.removeEventListener("webglcontextlost", aoPerderContexto);
      relogio.disconnect();
      relogio.dispose();
      recursos.forEach((recurso) => recurso.dispose());
      renderer.forceContextLoss();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 w-[42%]"
      style={{
        background:
          "radial-gradient(circle at 64% 50%, color-mix(in oklab, var(--brand-blue) 10%, transparent), transparent 68%)",
        maskImage: "linear-gradient(to right, transparent, #000 42%)",
        WebkitMaskImage: "linear-gradient(to right, transparent, #000 42%)",
      }}
    />
  );
}
