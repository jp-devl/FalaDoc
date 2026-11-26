import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { EventoHistoria } from "@/hooks/use-scroll-story";
import {
  CenaDocumentosFallback,
  type VarianteCenaDocumentos,
} from "@/components/cena-documentos-fallback";
import { cn } from "@/lib/utils";

export type { VarianteCenaDocumentos };

type PaletaTextura = {
  papel: string;
  borda: string;
  titulo: string;
  textoSecundario: string;
  cartao: string;
  linha: string;
  rodapeSecundario: string;
};

/* A landing mantém o acabamento anterior; a autenticação usa apenas a paleta oficial. */
const PALETA_LANDING: PaletaTextura = {
  papel: "#ffffff",
  borda: "#D8DEE9",
  titulo: "#0E1430",
  textoSecundario: "#5D6A82",
  cartao: "#F4F6FA",
  linha: "#D8DEE9",
  rodapeSecundario: "#6B7690",
};

const PALETA_AUTENTICACAO: PaletaTextura = {
  papel: "#FFFFFF",
  borda: "#E9EDF5",
  titulo: "#0E1430",
  textoSecundario: "#0B1026",
  cartao: "#F4F6FA",
  linha: "#E9EDF5",
  rodapeSecundario: "#0B1026",
};

function criarTexturaDocumento(
  titulo: string,
  subtitulo: string,
  corDestaque: string,
  corContraste: string,
  tipo: "principal" | "resumo" | "formulario",
  paleta: PaletaTextura,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 700;
  canvas.height = 900;

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Não foi possível criar a textura do documento.");
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Papel com acabamento suave.
  ctx.save();
  ctx.shadowColor = "rgba(11, 16, 38, 0.12)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = paleta.papel;
  ctx.beginPath();
  ctx.roundRect(20, 20, 660, 860, 30);
  ctx.fill();
  ctx.restore();

  // Borda delicada do papel.
  ctx.strokeStyle = paleta.borda;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(20, 20, 660, 860, 30);
  ctx.stroke();

  // Cabeçalho editorial.
  ctx.fillStyle = corDestaque;
  ctx.beginPath();
  ctx.roundRect(65, 75, 76, 10, 5);
  ctx.fill();

  ctx.fillStyle = paleta.textoSecundario;
  ctx.font = "bold 17px Arial";
  ctx.fillText("FALADOC  /  DOCUMENTO", 65, 115);

  ctx.fillStyle = paleta.titulo;
  ctx.font = "bold 43px Arial";
  ctx.fillText(titulo, 65, 175, 570);

  ctx.fillStyle = paleta.textoSecundario;
  ctx.font = "23px Arial";
  ctx.fillText(subtitulo, 65, 220, 570);

  // Divisor do cabeçalho.
  ctx.strokeStyle = paleta.borda;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(65, 245);
  ctx.lineTo(635, 245);
  ctx.stroke();

  // Cartão de informação principal.
  ctx.fillStyle = paleta.cartao;
  ctx.beginPath();
  ctx.roundRect(65, 275, 570, tipo === "formulario" ? 235 : 145, 22);
  ctx.fill();

  ctx.fillStyle = corDestaque;
  ctx.beginPath();
  ctx.roundRect(92, 302, 8, 70, 4);
  ctx.fill();

  ctx.fillStyle = paleta.titulo;
  ctx.font = "bold 23px Arial";
  ctx.fillText(
    tipo === "principal"
      ? "Dados do documento"
      : tipo === "resumo"
        ? "Resumo organizado"
        : "Informações",
    120,
    330,
  );

  ctx.fillStyle = paleta.textoSecundario;
  ctx.font = "19px Arial";
  ctx.fillText("Campos identificados automaticamente", 120, 365, 465);

  // Linhas de conteúdo com ritmo visual.
  const linhas =
    tipo === "principal"
      ? [475, 545, 615, 685, 755]
      : tipo === "resumo"
        ? [440, 510, 580, 650]
        : [535, 605, 675, 745];

  ctx.fillStyle = paleta.linha;

  linhas.forEach((y, index) => {
    const largura = index === linhas.length - 1 ? 300 : index % 2 === 0 ? 510 : 455;

    ctx.beginPath();
    ctx.roundRect(65, y, largura, 14, 7);
    ctx.fill();
  });

  // Campos adicionais do formulário.
  if (tipo === "formulario") {
    ctx.fillStyle = paleta.papel;
    ctx.strokeStyle = paleta.borda;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(92, 390, 510, 90, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = paleta.textoSecundario;
    ctx.font = "18px Arial";
    ctx.fillText("Campo preenchido", 115, 425);

    ctx.fillStyle = paleta.linha;
    ctx.beginPath();
    ctx.roundRect(115, 445, 340, 10, 5);
    ctx.fill();
  }

  // Rodapé de conclusão.
  ctx.fillStyle = corDestaque;
  ctx.beginPath();
  ctx.roundRect(65, 805, 220, 42, 13);
  ctx.fill();

  ctx.fillStyle = corContraste;
  ctx.font = "bold 17px Arial";
  ctx.fillText("DOCUMENTO PRONTO", 82, 832);

  ctx.fillStyle = paleta.rodapeSecundario;
  ctx.font = "16px Arial";
  ctx.fillText("Preenchido com FalaDoc", 315, 832);

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;

  return textura;
}

function limitar(valor: number) {
  return Math.max(-1, Math.min(1, valor));
}

export function ThreeDocumentScene({
  variante = "landing",
  className,
}: {
  variante?: VarianteCenaDocumentos;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [estadoWebGL, setEstadoWebGL] = useState<"aguardando" | "ativo" | "indisponivel">(
    "aguardando",
  );

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const autenticacao = variante !== "landing";
    const mobile = variante === "autenticacao-mobile";
    const paleta = autenticacao ? PALETA_AUTENTICACAO : PALETA_LANDING;

    const configuracao = mobile
      ? {
          cameraZ: 10.5,
          grupoEscala: 0.95,
          grupoX: 0,
          grupoY: -0.1,
          cursor: 0.04,
          flutuacao: 0.045,
          separacaoInicial: 0.16,
          anelRaio: 4.2,
          anelOpacidade: 0.15,
          luzCor: 0x009aff,
          luzIntensidade: 5,
          luzCursorCor: 0xff7a00,
          luzCursorIntensidade: 1.2,
          pontosClaro: [0x009aff, 0x0074ff, 0xff7a00],
          pontosEscuro: [0x009aff, 0x0074ff, 0xff7a00],
          pixelRatio: 1.5,
          segmentosPontos: 12,
          segmentosAnel: 96,
        }
      : autenticacao
        ? {
            cameraZ: 6.8,
            grupoEscala: 1,
            grupoX: 0.1,
            grupoY: 0,
            cursor: 0.075,
            flutuacao: 0.06,
            separacaoInicial: 0.22,
            anelRaio: 5.2,
            anelOpacidade: 0.2,
            luzCor: 0x009aff,
            luzIntensidade: 7,
            luzCursorCor: 0xff7a00,
            luzCursorIntensidade: 2.2,
            pontosClaro: [0x009aff, 0x0074ff, 0xff7a00, 0xff7a00],
            pontosEscuro: [0x009aff, 0x0074ff, 0xff7a00, 0xff7a00],
            pixelRatio: 2,
            segmentosPontos: 20,
            segmentosAnel: 180,
          }
        : {
            cameraZ: 8.4,
            grupoEscala: 1,
            grupoX: 0,
            grupoY: 0,
            cursor: 0.12,
            flutuacao: 0.08,
            separacaoInicial: 0.18,
            anelRaio: 3.35,
            anelOpacidade: 0.18,
            luzCor: 0x009aff,
            luzIntensidade: 8,
            luzCursorCor: 0x009aff,
            luzCursorIntensidade: 1.8,
            pontosClaro: [0x009aff, 0x5d6a82, 0xc45200, 0xc45200],
            pontosEscuro: [0x009aff, 0x5d6a82, 0xff7a00, 0xff7a00],
            pixelRatio: 2,
            segmentosPontos: 20,
            segmentosAnel: 140,
          };

    const consultaMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    let movimentoReduzido = consultaMovimento.matches;
    let desmontado = false;

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setEstadoWebGL("indisponivel");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, configuracao.pixelRatio));
    renderer.setSize(container.clientWidth, Math.max(container.clientHeight, 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = "absolute inset-0 size-full pointer-events-none";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.opacity = "0";
    renderer.domElement.style.transition = movimentoReduzido ? "none" : "opacity 900ms ease-out";
    renderer.domElement.setAttribute("aria-hidden", "true");

    container.appendChild(renderer.domElement);

    let canvasVisivel = false;
    let animationFrame = 0;

    const mostrarCanvas = () => {
      if (canvasVisivel) return;
      canvasVisivel = true;
      renderer.domElement.style.opacity = "1";
      if (!desmontado) setEstadoWebGL("ativo");
    };

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0, configuracao.cameraZ);

    // Iluminação suave, reforçada apenas pelo brilho da composição.
    scene.add(new THREE.AmbientLight(0xffffff, mobile ? 1.2 : autenticacao ? 1.45 : 1.8));

    const luzPrincipal = new THREE.DirectionalLight(
      0xffffff,
      mobile ? 2.4 : autenticacao ? 3.2 : 3.8,
    );
    luzPrincipal.position.set(4, 5, 8);
    scene.add(luzPrincipal);

    const luzQuente = new THREE.PointLight(configuracao.luzCor, configuracao.luzIntensidade, 20);
    luzQuente.position.set(
      mobile ? -2.5 : autenticacao ? -4.2 : -4,
      mobile ? -1.6 : autenticacao ? -2.2 : -2,
      4,
    );
    scene.add(luzQuente);

    const luzCursor = new THREE.PointLight(
      configuracao.luzCursorCor,
      configuracao.luzCursorIntensidade,
      12,
    );
    scene.add(luzCursor);

    const grupo = new THREE.Group();
    scene.add(grupo);

    const texturas: [THREE.CanvasTexture, THREE.CanvasTexture, THREE.CanvasTexture] = autenticacao
      ? [
          criarTexturaDocumento(
            "Documento",
            "Preenchimento inteligente",
            "#0074FF",
            "#FFFFFF",
            "principal",
            paleta,
          ),
          criarTexturaDocumento(
            "Resumo",
            "Informações organizadas",
            "#0B1026",
            "#FFFFFF",
            "resumo",
            paleta,
          ),
          criarTexturaDocumento(
            "Formulário",
            "Campos preenchidos",
            "#FF7A00",
            "#0B1026",
            "formulario",
            paleta,
          ),
        ]
      : [
          criarTexturaDocumento(
            "Documento",
            "Preenchimento inteligente",
            "#0066D6",
            "#ffffff",
            "principal",
            paleta,
          ),
          criarTexturaDocumento(
            "Resumo",
            "Informações organizadas",
            "#0E1430",
            "#ffffff",
            "resumo",
            paleta,
          ),
          criarTexturaDocumento(
            "Formulário",
            "Campos preenchidos",
            "#C45200",
            "#ffffff",
            "formulario",
            paleta,
          ),
        ];

    const documentos = mobile
      ? [
          {
            textura: texturas[0],
            largura: 2.8,
            altura: 3.8,
            x: 0,
            y: 0.2,
            z: 1,
            rotacao: -0.035,
            inclinacaoY: -0.05,
          },
          {
            textura: texturas[1],
            largura: 2.0,
            altura: 2.7,
            x: -1.9,
            y: -0.8,
            z: -0.4,
            rotacao: 0.14,
            inclinacaoY: 0.1,
          },
          {
            textura: texturas[2],
            largura: 1.9,
            altura: 2.6,
            x: 1.9,
            y: 0.6,
            z: -0.3,
            rotacao: -0.12,
            inclinacaoY: -0.09,
          },
        ]
      : autenticacao
        ? [
            {
              textura: texturas[0],
              largura: 3.6,
              altura: 4.7,
              x: 0.2,
              y: 0.1,
              z: 1.6,
              rotacao: -0.035,
              inclinacaoY: -0.05,
            },
            {
              textura: texturas[1],
              largura: 2.7,
              altura: 3.5,
              x: -3.15,
              y: -0.65,
              z: -0.2,
              rotacao: 0.14,
              inclinacaoY: 0.1,
            },
            {
              textura: texturas[2],
              largura: 2.5,
              altura: 3.3,
              x: 3.35,
              y: 0.5,
              z: -0.35,
              rotacao: -0.12,
              inclinacaoY: -0.09,
            },
          ]
        : [
            {
              textura: texturas[0],
              largura: 3.0,
              altura: 3.9,
              x: 0,
              y: 0,
              z: 1.15,
              rotacao: -0.045,
              inclinacaoY: -0.08,
            },
            {
              textura: texturas[1],
              largura: 2.0,
              altura: 2.65,
              x: -2.05,
              y: -0.48,
              z: -0.35,
              rotacao: 0.17,
              inclinacaoY: 0.12,
            },
            {
              textura: texturas[2],
              largura: 1.95,
              altura: 2.65,
              x: 2.05,
              y: 0.42,
              z: -0.25,
              rotacao: -0.16,
              inclinacaoY: -0.12,
            },
          ];

    const materiaisDocumento: THREE.MeshBasicMaterial[] = [];
    const geometriasDocumento: THREE.PlaneGeometry[] = [];

    documentos.forEach((documento) => {
      const geometria = new THREE.PlaneGeometry(documento.largura, documento.altura);
      const material = new THREE.MeshBasicMaterial({
        map: documento.textura,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const malha = new THREE.Mesh(geometria, material);

      malha.position.set(documento.x, documento.y, documento.z);
      malha.rotation.z = documento.rotacao;
      malha.rotation.y = documento.inclinacaoY;

      grupo.add(malha);
      materiaisDocumento.push(material);
      geometriasDocumento.push(geometria);
    });

    const posicoesPontos = mobile
      ? [
          { x: -1.8, y: 1.7, z: 0.1, tamanho: 0.06 },
          { x: 1.7, y: -1.4, z: 0.4, tamanho: 0.065 },
          { x: 0.8, y: 2.4, z: -0.4, tamanho: 0.05 },
        ]
      : autenticacao
        ? [
            { x: -4.6, y: 2.2, z: 0.1, tamanho: 0.085 },
            { x: 4.2, y: -1.8, z: 0.4, tamanho: 0.095 },
            { x: 1.4, y: 2.9, z: -0.4, tamanho: 0.07 },
            { x: -3.4, y: -2.4, z: -0.3, tamanho: 0.065 },
          ]
        : [
            { x: -3.25, y: 2.0, z: 0.1, tamanho: 0.08 },
            { x: 3.2, y: -1.9, z: 0.4, tamanho: 0.1 },
            { x: 1.1, y: 2.35, z: -0.4, tamanho: 0.07 },
            { x: -2.9, y: -2.0, z: -0.3, tamanho: 0.06 },
          ];

    const pontos: THREE.Mesh[] = [];
    const basesPontos: number[] = [];
    const geometriasPontos: THREE.SphereGeometry[] = [];
    const materiaisPontos: THREE.MeshStandardMaterial[] = [];

    posicoesPontos.forEach((ponto) => {
      const geometria = new THREE.SphereGeometry(
        ponto.tamanho,
        configuracao.segmentosPontos,
        configuracao.segmentosPontos,
      );
      const material = new THREE.MeshStandardMaterial({
        color: configuracao.luzCor,
        emissive: configuracao.luzCor,
        emissiveIntensity: 0.35,
        metalness: 0.2,
        roughness: 0.3,
      });
      const malha = new THREE.Mesh(geometria, material);

      malha.position.set(ponto.x, ponto.y, ponto.z);
      basesPontos.push(ponto.y);
      scene.add(malha);
      pontos.push(malha);
      geometriasPontos.push(geometria);
      materiaisPontos.push(material);
    });

    // Aro azul elétrico atrás da composição.
    const anelGeometria = new THREE.TorusGeometry(
      configuracao.anelRaio,
      0.02,
      8,
      configuracao.segmentosAnel,
    );
    const anelMaterial = new THREE.MeshBasicMaterial({
      color: configuracao.luzCor,
      transparent: true,
      opacity: configuracao.anelOpacidade,
    });
    const anel = new THREE.Mesh(anelGeometria, anelMaterial);

    anel.position.z = -1.8;
    anel.rotation.x = 0.2;
    anel.rotation.y = -0.25;
    scene.add(anel);

    let mouseX = 0;
    let mouseY = 0;
    let movimentoX = 0;
    let movimentoY = 0;
    let entradaAtual = movimentoReduzido ? 1 : 0;
    let escalaViewport = 1;

    /* A câmera abre em telas estreitas para manter a imersão sem cortar demais a composição. */
    const configurarViewport = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (!width || !height) return;

      const aspecto = width / height;
      camera.aspect = aspecto;
      camera.position.z =
        autenticacao && !mobile
          ? configuracao.cameraZ * Math.max(1, 1.15 / aspecto)
          : configuracao.cameraZ;
      escalaViewport = autenticacao && !mobile ? Math.min(1, Math.max(0.82, aspecto / 1.15)) : 1;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    configurarViewport();

    let separacaoAlvo = configuracao.separacaoInicial;
    let inclinacaoAlvo = 0;
    let brilhoAlvo = 0.22;
    let separacaoAtual = separacaoAlvo;
    let inclinacaoAtual = 0;
    let brilhoAtual = brilhoAlvo;

    const atualizarCena = (tempo: number) => {
      const entrada = entradaAtual;

      grupo.scale.setScalar(configuracao.grupoEscala * escalaViewport * (0.94 + 0.06 * entrada));
      grupo.position.set(
        configuracao.grupoX,
        configuracao.grupoY -
          0.12 * (1 - entrada) +
          Math.sin(tempo * 0.65) * configuracao.flutuacao,
        0,
      );
      grupo.rotation.y = movimentoX * configuracao.cursor + inclinacaoAtual;
      grupo.rotation.x = -movimentoY * configuracao.cursor * 0.72;

      documentos.forEach((documento, index) => {
        const malha = grupo.children[index] as THREE.Mesh;
        const lado = index === 1 ? -1 : index === 2 ? 1 : 0;

        malha.position.x = documento.x + lado * separacaoAtual * 0.4;
        malha.position.y =
          documento.y +
          Math.sin(tempo * 0.7 + index * 1.5) * 0.055 +
          (index === 0 ? separacaoAtual * 0.08 : 0);
        malha.position.z = documento.z - (index === 0 ? 0 : separacaoAtual * 0.3);
        malha.rotation.z = documento.rotacao + Math.sin(tempo * 0.35 + index) * 0.006;
        malha.rotation.y = documento.inclinacaoY + movimentoX * 0.05;
      });

      pontos.forEach((ponto, index) => {
        ponto.position.y = (basesPontos[index] ?? 0) + Math.sin(tempo * 0.8 + index) * 0.022;
      });

      luzQuente.intensity =
        configuracao.luzIntensidade * (0.75 + brilhoAtual * 0.65) * (0.5 + 0.5 * entrada);
      luzCursor.position.set(movimentoX * 2.8, -movimentoY * 1.8, 3);
      luzCursor.intensity =
        configuracao.luzCursorIntensidade * (0.55 + brilhoAtual * 0.45) * (0.4 + 0.6 * entrada);
      anelMaterial.opacity =
        configuracao.anelOpacidade * (0.75 + brilhoAtual * 0.25) * (0.35 + 0.65 * entrada);
      anel.rotation.z = tempo * 0.025;
    };

    const renderizarSePausado = (entradaConcluida = true) => {
      if (animationFrame) return;

      if (entradaConcluida) entradaAtual = 1;
      movimentoX = 0;
      movimentoY = 0;
      separacaoAtual = separacaoAlvo;
      inclinacaoAtual = inclinacaoAlvo;
      brilhoAtual = brilhoAlvo;
      atualizarCena(0);
      renderer.render(scene, camera);
      mostrarCanvas();
    };

    /* A cena acompanha o tema sem recriar geometrias nem texturas. */
    const aplicarTemaCena = (entradaConcluida = true) => {
      const escuro = document.documentElement.classList.contains("dark");
      const cores = escuro ? configuracao.pontosEscuro : configuracao.pontosClaro;

      luzQuente.color.setHex(configuracao.luzCor);
      anelMaterial.color.setHex(configuracao.luzCor);

      pontos.forEach((ponto, index) => {
        const material = ponto.material as THREE.MeshStandardMaterial;
        const cor = cores[index] ?? configuracao.luzCor;
        material.color.setHex(cor);
        material.emissive.setHex(cor);
      });

      renderizarSePausado(entradaConcluida);
    };

    aplicarTemaCena(false);

    const observadorTema = new MutationObserver(() => aplicarTemaCena());
    observadorTema.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    /* A landing continua reagindo às fases de rolagem; a autenticação tem composição fixa. */
    const fases = {
      arquivo: { separacao: 0.18, inclinacao: 0, brilho: 0.2 },
      voz: { separacao: 1, inclinacao: 0.05, brilho: 0.85 },
      preenchimento: { separacao: 0.7, inclinacao: -0.045, brilho: 1 },
      resultado: { separacao: 0.1, inclinacao: 0, brilho: 0.4 },
      final: { separacao: 0, inclinacao: 0, brilho: 0.22 },
    } as const;

    const aoMudarHistoria = (evento: Event) => {
      const { fase, progresso, reduzido } = (evento as EventoHistoria).detail;
      const alvo = fases[fase] ?? fases.arquivo;
      const intensidade = reduzido ? 0 : 0.65 + progresso * 0.35;

      separacaoAlvo = alvo.separacao * intensidade;
      inclinacaoAlvo = alvo.inclinacao * intensidade;
      brilhoAlvo = alvo.brilho * intensidade;
    };

    /* O ponteiro é lido na janela: a cena nunca intercepta cliques do formulário. */
    const aoMoverPonteiro = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const limites = container.getBoundingClientRect();

      if (!limites.width || !limites.height) return;

      mouseX = limitar(((event.clientX - limites.left) / limites.width - 0.5) * 2);
      mouseY = limitar(((event.clientY - limites.top) / limites.height - 0.5) * 2);
    };

    const aoSairPonteiro = () => {
      mouseX = 0;
      mouseY = 0;
    };

    const onResize = () => {
      configurarViewport();
      renderer.render(scene, camera);
      mostrarCanvas();
    };

    window.addEventListener("pointermove", aoMoverPonteiro, { passive: true });
    window.addEventListener("blur", aoSairPonteiro);
    document.addEventListener("pointerleave", aoSairPonteiro);
    window.addEventListener("resize", onResize);
    if (!autenticacao) document.addEventListener("faladoc:story", aoMudarHistoria);

    const relogio = new THREE.Timer();
    relogio.connect(document);
    const tempoInicio = relogio.getElapsed();

    let emTela = true;

    const deveAnimar = () => !movimentoReduzido && emTela && !document.hidden;

    const animar = (timestamp: number) => {
      relogio.update(timestamp);
      const tempo = relogio.getElapsed();

      const bruto = Math.min(1, (tempo - tempoInicio) / 1.05);
      entradaAtual = 1 - Math.pow(1 - bruto, 3);

      movimentoX += (mouseX - movimentoX) * 0.035;
      movimentoY += (mouseY - movimentoY) * 0.035;
      separacaoAtual += (separacaoAlvo - separacaoAtual) * 0.055;
      inclinacaoAtual += (inclinacaoAlvo - inclinacaoAtual) * 0.045;
      brilhoAtual += (brilhoAlvo - brilhoAtual) * 0.06;

      atualizarCena(tempo);
      renderer.render(scene, camera);
      mostrarCanvas();
      animationFrame = window.requestAnimationFrame(animar);
    };

    const pararAnimacao = () => {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }

      if (!document.hidden) renderizarSePausado();
    };

    const sincronizarAnimacao = () => {
      if (deveAnimar()) {
        if (!animationFrame) animar(performance.now());
      } else {
        pararAnimacao();
      }
    };

    const observadorVisibilidade = new IntersectionObserver(
      (entradas) => {
        emTela = entradas[0]?.isIntersecting ?? true;
        sincronizarAnimacao();
      },
      { rootMargin: "120px" },
    );
    observadorVisibilidade.observe(container);

    const aoMudarVisibilidade = () => sincronizarAnimacao();
    const aoMudarMovimento = (evento: MediaQueryListEvent) => {
      movimentoReduzido = evento.matches;
      renderer.domElement.style.transition = movimentoReduzido ? "none" : "opacity 900ms ease-out";
      sincronizarAnimacao();
    };
    const aoPerderContexto = (evento: Event) => {
      evento.preventDefault();
      if (!desmontado) setEstadoWebGL("indisponivel");
    };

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
      document.removeEventListener("pointerleave", aoSairPonteiro);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
      document.removeEventListener("faladoc:story", aoMudarHistoria);
      consultaMovimento.removeEventListener("change", aoMudarMovimento);
      renderer.domElement.removeEventListener("webglcontextlost", aoPerderContexto);

      relogio.disconnect();
      relogio.dispose();

      texturas.forEach((textura) => textura.dispose());
      materiaisDocumento.forEach((material) => material.dispose());
      geometriasDocumento.forEach((geometria) => geometria.dispose());
      materiaisPontos.forEach((material) => material.dispose());
      geometriasPontos.forEach((geometria) => geometria.dispose());
      anelGeometria.dispose();
      anelMaterial.dispose();

      renderer.forceContextLoss();
      renderer.dispose();

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variante]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={
        variante !== "landing"
          ? "Ambiente tridimensional FalaDoc com documentos inteligentes e preenchimento por voz"
          : "Visualização tridimensional de documentos organizados pelo FalaDoc"
      }
      className={cn(
        "relative w-full overflow-hidden pointer-events-none",
        variante !== "landing" ? "h-screen w-screen" : "h-[400px] sm:h-[500px] lg:h-[560px]",
        className,
      )}
    >
      {estadoWebGL !== "ativo" && <CenaDocumentosFallback variante={variante} />}
    </div>
  );
}
