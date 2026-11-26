import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  Clock,
  FileBadge,
  FileCheck2,
  FileImage,
  FileText,
  FileType,
  FileUp,
  Inbox,
  LogOut,
  Mic,
  MoreHorizontal,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Marca } from "@/components/marca";
import { TemaToggle } from "@/components/tema-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { cabecalhoAuth } from "@/lib/sessao";
import { normalizarEstrutura, type Estrutura } from "@/lib/estrutura";
import { MODELO_EXEMPLO } from "@/lib/modelo-exemplo";
import { mensagemErro } from "@/lib/erros";
import { ConsoleLeitura } from "@/components/console-leitura";
import { EsqueletoFormulario } from "@/components/esqueleto-formulario";
import { OndaVozAwwards } from "@/components/onda-voz-awwwards";

/* A cena 3D só entra no bundle quando há desktop, movimento permitido e recursos suficientes. */
const CenaUploadModelos = lazy(() => import("@/components/cena-upload-modelos"));

export const Route = createFileRoute("/_authenticated/modelos")({
  head: () => ({
    meta: [
      { title: "Meus modelos | Docfly" },
      {
        name: "description",
        content: "Envie documentos e gerencie os modelos de formulário que você preenche por voz.",
      },
      { property: "og:title", content: "Meus modelos | Docfly" },
      { property: "og:description", content: "Seus formulários de voz, sempre à mão." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Modelos,
});

type Modelo = {
  id: string;
  nome: string;
  descricao: string | null;
  arquivo_nome: string | null;
  arquivo_path: string | null;
  capa_path: string | null;
  capa_url?: string | null;
  preenchido_em: string | null;
  estrutura: unknown;
  created_at: string;
};

const ACEITOS = [".doc", ".docx", ".pdf", ".txt", ".md"];

const FAMILIAS: Array<[RegExp, string]> = [
  [/\.(mov|mp4|avi|mkv|webm|wmv|m4v|3gp)$/i, "é um vídeo, e vídeos não têm texto para ler"],
  [/\.(mp3|wav|m4a|ogg|aac|flac)$/i, "é um áudio, e áudios não têm texto para ler"],
  [/\.(zip|rar|7z|tar|gz)$/i, "é um arquivo compactado; extraia e envie o documento de dentro"],
  [/\.(xls|xlsx|csv)$/i, "é uma planilha; salve como PDF antes de enviar"],
  [/\.(ppt|pptx)$/i, "é uma apresentação; salve como PDF antes de enviar"],
  [/\.(exe|dmg|apk|app)$/i, "é um programa, não um documento"],
];

type CategoriaDocumento = "word" | "pdf" | "texto" | "imagem" | "modelo";

/* Ícones e cores por tipo de arquivo, sempre com tokens da identidade FalaDoc. */
const CATEGORIAS: Record<CategoriaDocumento, { Icone: typeof FileText; estilo: string }> = {
  word: {
    Icone: FileType,
    estilo:
      "border-brand-blue/15 bg-brand-blue-tint text-brand-blue-deep dark:border-brand-blue/25 dark:bg-brand-blue/10 dark:text-brand-blue-bright",
  },
  pdf: {
    Icone: FileBadge,
    estilo:
      "border-brand-orange/20 bg-brand-orange/10 text-brand-orange-deep dark:border-brand-orange/25 dark:text-brand-orange",
  },
  texto: {
    Icone: FileText,
    estilo: "border-border/70 bg-muted text-muted-foreground",
  },
  imagem: {
    Icone: FileImage,
    estilo:
      "border-brand-blue/15 bg-brand-blue-tint text-brand-blue-deep dark:border-brand-blue/25 dark:bg-brand-blue/10 dark:text-brand-blue-bright",
  },
  modelo: {
    Icone: FileText,
    estilo: "border-border/70 bg-muted text-muted-foreground",
  },
};

function categoriaDocumento(nomeArquivo: string): CategoriaDocumento {
  const nome = nomeArquivo.toLowerCase();
  if (/\.(doc|docx)$/.test(nome)) return "word";
  if (/\.pdf$/.test(nome)) return "pdf";
  if (/\.(txt|md)$/.test(nome)) return "texto";
  if (/\.(jpe?g|png|webp|heic|heif|gif|bmp)$/.test(nome)) return "imagem";
  return "modelo";
}

/** Valida o arquivo antes de enviar e devolve a mensagem de erro em português. */
function validarArquivo(file: File): { erro: string; motivo: string } | null {
  const nome = file.name.toLowerCase();
  const ext = nome.slice(nome.lastIndexOf(".")) || "sem extensão";
  const imagem =
    file.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test(nome);

  if (file.size > 60 * 1024 * 1024) {
    return {
      erro: `O arquivo "${file.name}" tem ${(file.size / 1048576).toFixed(1)} MB e o limite é 60 MB.`,
      motivo: "arquivo grande demais para leitura",
    };
  }

  for (const [regex, motivo] of FAMILIAS) {
    if (regex.test(nome)) {
      return {
        erro: `O arquivo "${file.name}" não atende aos requisitos porque é ${ext}.`,
        motivo,
      };
    }
  }

  if (!imagem && !ACEITOS.some((a) => nome.endsWith(a))) {
    return {
      erro: `O arquivo "${file.name}" não atende aos requisitos porque é ${ext}.`,
      motivo: "esse formato não é aceito pelo leitor",
    };
  }
  return null;
}

/** Miniatura do documento (primeira página do PDF ou a própria imagem reduzida). */
async function gerarCapa(file: File): Promise<Blob | null> {
  try {
    const ehPdf = /\.pdf$/i.test(file.name) || file.type === "application/pdf";
    const ehImagem = file.type.startsWith("image/");
    if (!ehPdf && !ehImagem) return null;
    const canvas = document.createElement("canvas");
    if (ehPdf) {
      await import("@/lib/polyfill-pdfjs");
      const pdfjs = await import("pdfjs-dist");
      const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const pagina = await doc.getPage(1);
      const base = pagina.getViewport({ scale: 1 });
      const vp = pagina.getViewport({ scale: Math.min(1, 480 / base.width) });
      canvas.width = Math.round(vp.width);
      canvas.height = Math.round(vp.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      await pagina.render({ canvas, viewport: vp }).promise;
    } else {
      const bmp = await createImageBitmap(file);
      const escala = Math.min(1, 480 / bmp.width);
      canvas.width = Math.max(1, Math.round(bmp.width * escala));
      canvas.height = Math.max(1, Math.round(bmp.height * escala));
      canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      bmp.close();
    }
    return await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.75));
  } catch {
    return null;
  }
}

function Modelos() {
  const navigate = useNavigate();
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [etapa, setEtapa] = useState("");
  const [nomeArquivo, setNomeArquivo] = useState("");
  const [erro, setErro] = useState<{ erro: string; motivo: string } | null>(null);
  const [arrastando, setArrastando] = useState(false);
  const [mostrarCena, setMostrarCena] = useState(false);
  const [waveEnergy, setWaveEnergy] = useState(0.5);
  const [ondaAtiva, setOndaAtiva] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const ponteiroRaf = useRef(0);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const movimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizar = () => {
      const nucleos = navigator.hardwareConcurrency ?? 8;
      const memoria = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
      setMostrarCena(desktop.matches && !movimento.matches && nucleos >= 4 && memoria >= 4);
    };
    atualizar();
    desktop.addEventListener("change", atualizar);
    movimento.addEventListener("change", atualizar);
    return () => {
      desktop.removeEventListener("change", atualizar);
      movimento.removeEventListener("change", atualizar);
    };
  }, []);

  useEffect(() => () => window.cancelAnimationFrame(ponteiroRaf.current), []);

  function agendarPonteiro(acao: () => void) {
    if (ponteiroRaf.current) return;
    ponteiroRaf.current = window.requestAnimationFrame(() => {
      ponteiroRaf.current = 0;
      acao();
    });
  }

  function moverLuz(evento: PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const alvo = evento.currentTarget;
    const retangulo = alvo.getBoundingClientRect();
    const x = ((evento.clientX - retangulo.left) / retangulo.width) * 100;
    const y = ((evento.clientY - retangulo.top) / retangulo.height) * 100;
    agendarPonteiro(() => {
      alvo.style.setProperty("--mouse-x", `${x}%`);
      alvo.style.setProperty("--mouse-y", `${y}%`);
    });
  }

  function moverCartao(evento: PointerEvent<HTMLElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const alvo = evento.currentTarget;
    const retangulo = alvo.getBoundingClientRect();
    const x = evento.clientX - retangulo.left;
    const y = evento.clientY - retangulo.top;
    agendarPonteiro(() => {
      alvo.style.setProperty("--card-x", `${x}px`);
      alvo.style.setProperty("--card-y", `${y}px`);
    });
  }

  async function carregar() {
    const { data, error } = await supabase
      .from("modelos")
      .select(
        "id, nome, descricao, arquivo_nome, arquivo_path, capa_path, preenchido_em, estrutura, created_at",
      )
      .order("created_at", { ascending: false });
    if (error) toast.error("Não consegui carregar seus modelos.");
    const lista = (data as Modelo[] | null) ?? [];
    const comCapa = await Promise.all(
      lista.map(async (m) => {
        if (!m.capa_path) return m;
        const { data: assinada } = await supabase.storage
          .from("documentos")
          .createSignedUrl(m.capa_path, 3600);
        return { ...m, capa_url: assinada?.signedUrl ?? null };
      }),
    );
    setModelos(comCapa);
    setCarregando(false);
  }

  useEffect(() => {
    void carregar();
  }, []);

  async function enviarArquivo(file: File) {
    setNomeArquivo(file.name);
    setErro(null);
    const invalido = validarArquivo(file);
    if (invalido) {
      setEnviando(true);
      setErro(invalido);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setEnviando(true);
    setEtapa("Lendo o documento…");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/parse-document", {
        method: "POST",
        headers: await cabecalhoAuth(),
        body: fd,
      });
      const data = (await res.json()) as {
        nome?: string;
        descricao?: string;
        estrutura?: Estrutura;
        error?: string;
      };
      if (!res.ok || data.error) throw new Error(data.error ?? "Falha ao ler o documento.");

      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) throw new Error("Sessão expirada. Entre novamente.");

      setEtapa("Guardando o arquivo…");
      const path = `${uid}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
      const up = await supabase.storage.from("documentos").upload(path, file);
      if (up.error) {
        throw new Error(
          "Não consegui guardar o arquivo original. Verifique sua conexão e tente novamente.",
        );
      }

      setEtapa("Criando o formulário…");
      let capaPath: string | null = null;
      const capa = await gerarCapa(file);
      if (capa) {
        const capaFull = `${uid}/capa-${crypto.randomUUID()}.jpg`;
        const upCapa = await supabase.storage
          .from("documentos")
          .upload(capaFull, capa, { contentType: "image/jpeg" });
        if (!upCapa.error) capaPath = capaFull;
      }

      const { data: novo, error } = await supabase
        .from("modelos")
        .insert({
          user_id: uid,
          nome: data.nome ?? file.name,
          descricao: data.descricao ?? null,
          arquivo_nome: file.name,
          arquivo_path: path,
          capa_path: capaPath,
          estrutura: (data.estrutura ?? []) as never,
        })
        .select("id")
        .single();
      if (error) throw error;

      toast.success("Formulário criado! Agora é só falar.");
      void navigate({ to: "/modelo/$id", params: { id: novo.id } });
    } catch (err) {
      const msg = mensagemErro(err, "Não consegui processar esse documento.");
      setErro({ erro: msg, motivo: "a leitura do documento não foi concluída" });
      setEtapa("");
      if (inputRef.current) inputRef.current.value = "";
      return;
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
    setEnviando(false);
    setEtapa("");
  }

  async function criarExemplo() {
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) return;
    const { data, error } = await supabase
      .from("modelos")
      .insert({
        user_id: uid,
        nome: MODELO_EXEMPLO.nome,
        descricao: MODELO_EXEMPLO.descricao,
        estrutura: MODELO_EXEMPLO.estrutura as never,
      })
      .select("id")
      .single();
    if (error || !data) {
      toast.error("Não consegui criar o exemplo.");
      return;
    }
    void navigate({ to: "/modelo/$id", params: { id: data.id } });
  }

  /** Abre a rota de preenchimento por voz já existente e pulsa a onda do dropzone. */
  function startVoiceFilling(docId: string) {
    setWaveEnergy(2.0);
    setOndaAtiva(true);
    void navigate({ to: "/modelo/$id", params: { id: docId } });
  }

  async function excluir(id: string) {
    const { error } = await supabase.from("modelos").delete().eq("id", id);
    if (error) {
      toast.error("Não consegui excluir.");
      return;
    }
    setModelos((m) => m.filter((x) => x.id !== id));
    toast.success("Modelo excluído.");
  }

  async function sair() {
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <main className="min-h-screen bg-muted/60 pb-24">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-card/90 backdrop-blur transition-colors">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="min-w-0 transition-transform duration-200 active:scale-95">
            <Marca tamanho="sm" />
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <TemaToggle />
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-2 rounded-full border-border/80 px-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95"
              onClick={sair}
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <div
        onPointerMove={moverLuz}
        className="faladoc-awwards-shell mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        <div className="animate-fade-in">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue/20 bg-brand-blue-tint px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-blue-deep dark:border-brand-blue/30 dark:bg-brand-blue/10 dark:text-brand-blue-bright">
              <Sparkles className="size-3" /> Formulários por voz
            </span>
            {!carregando && modelos.length > 0 ? (
              <span className="rounded-full border border-border/70 bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground">
                {modelos.length} {modelos.length === 1 ? "modelo" : "modelos"}
              </span>
            ) : null}
          </div>
          <h1 className="faladoc-hero-heading mt-4 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
            Meus modelos
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Envie um formulário em Word, PDF, texto ou foto. Eu descubro os campos e você preenche
            falando.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".doc,.docx,.pdf,.txt,.md,image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void enviarArquivo(f);
          }}
        />

        {enviando ? (
          <div className="mt-6 animate-fade-in space-y-4">
            <ConsoleLeitura
              arquivo={nomeArquivo}
              etapa={etapa}
              erro={erro?.erro ?? null}
              motivo={erro?.motivo ?? null}
              onVoltar={() => {
                setErro(null);
                setEnviando(false);
              }}
              onTentarNovamente={() => {
                setErro(null);
                setEnviando(false);
                window.setTimeout(() => inputRef.current?.click(), 60);
              }}
            />
            {!erro && <EsqueletoFormulario titulo={etapa || "Montando seu formulário…"} />}
          </div>
        ) : (
          <section
            aria-labelledby="upload-titulo"
            onDragOver={(e) => {
              e.preventDefault();
              setArrastando(true);
              setWaveEnergy(1.6);
              setOndaAtiva(true);
            }}
            onDragLeave={() => {
              setArrastando(false);
              setWaveEnergy(0.5);
              setOndaAtiva(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setArrastando(false);
              setWaveEnergy(0.5);
              setOndaAtiva(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void enviarArquivo(f);
            }}
            style={{ animationDelay: "90ms" }}
            className={`faladoc-dropzone-glass animate-fade-in relative mt-8 overflow-hidden rounded-2xl border border-dashed p-6 text-center sm:p-10 ${
              arrastando
                ? "is-dragging border-brand-blue bg-brand-blue/10"
                : "border-brand-blue/25 bg-card hover:border-brand-blue/50"
            }`}
          >
            {mostrarCena ? (
              <Suspense fallback={null}>
                <CenaUploadModelos />
              </Suspense>
            ) : null}
            <OndaVozAwwards energia={waveEnergy} ativa={ondaAtiva} />
            <div className="relative z-10">
              <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-brand-blue/15 bg-brand-blue-tint text-brand-blue-deep dark:border-brand-blue/25 dark:bg-brand-blue/10 dark:text-brand-blue-bright">
                <FileUp className="size-6" strokeWidth={1.75} />
              </div>
              <h2
                id="upload-titulo"
                className="mt-5 font-heading text-xl font-bold text-foreground sm:text-2xl"
              >
                Envie seu documento
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Word, PDF, texto ou foto — até 60 MB
              </p>
              <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
                <Button
                  size="lg"
                  onClick={() => inputRef.current?.click()}
                  className="faladoc-btn-shimmer h-12 gap-2 px-7 text-base shadow-none hover:shadow-none"
                >
                  <FileUp className="size-5" /> Escolher arquivo
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={criarExemplo}
                  className="faladoc-btn-shimmer h-12 gap-2 px-6 text-sm text-muted-foreground shadow-none hover:text-foreground hover:shadow-none"
                >
                  <Sparkles className="size-4" /> Usar modelo de exemplo
                </Button>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                ou arraste e solte o arquivo aqui
              </p>
            </div>
          </section>
        )}

        <div
          style={{ animationDelay: "150ms" }}
          className="animate-fade-in mt-4 flex flex-col gap-2 rounded-xl border border-border/60 bg-card/60 px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-1"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-3.5 shrink-0 text-primary" />
            Seus documentos são processados com segurança.
          </span>
          <span className="flex items-center gap-2">
            <FileCheck2 className="size-3.5 shrink-0 text-primary" />
            Não alteramos o arquivo original.
          </span>
        </div>

        <div className="mt-12">
          {carregando ? (
            <div
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
              aria-label="Carregando documentos"
            >
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-40 rounded-2xl border border-border/70 bg-card p-5">
                  <div className="flex items-start gap-3.5">
                    <div className="skeleton-shimmer size-11 shrink-0 rounded-xl bg-muted" />
                    <div className="min-w-0 flex-1 space-y-2.5 pt-1">
                      <div
                        className="skeleton-shimmer h-3.5 rounded-md bg-muted"
                        style={{ width: `${62 + i * 8}%` }}
                      />
                      <div className="skeleton-shimmer h-2.5 w-2/5 rounded-md bg-muted" />
                    </div>
                  </div>
                  <div className="mt-8 flex gap-2">
                    <div className="skeleton-shimmer h-5 w-20 rounded-md bg-muted" />
                    <div className="skeleton-shimmer h-5 w-16 rounded-md bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : modelos.length === 0 ? (
            <div className="animate-fade-in rounded-2xl border border-dashed border-border/70 bg-card/60 px-6 py-14 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
                <Inbox className="size-5" />
              </div>
              <p className="mt-4 text-sm font-semibold text-foreground">Nenhum modelo ainda</p>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                Os documentos que você enviar aparecerão aqui, prontos para preencher por voz.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <h2 className="font-heading text-lg font-bold text-foreground sm:text-xl">
                  Documentos recentes
                </h2>
                <span className="rounded-full border border-border/70 bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  {modelos.length} {modelos.length === 1 ? "documento" : "documentos"}
                </span>
              </div>
              <div className="docs-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {modelos.map((m, i) => {
                  const campos = normalizarEstrutura(m.estrutura).reduce(
                    (n, s) => n + s.campos.length,
                    0,
                  );
                  const nomeArq = m.arquivo_nome ?? "";
                  const tipo = nomeArq.includes(".")
                    ? nomeArq.slice(nomeArq.lastIndexOf(".") + 1).toUpperCase()
                    : "MODELO";
                  const categoria = CATEGORIAS[categoriaDocumento(nomeArq)];
                  const Icone = categoria.Icone;
                  const data = new Date(m.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  });
                  const ultimoPreenchimento = m.preenchido_em
                    ? new Date(m.preenchido_em).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "short",
                      })
                    : null;
                  return (
                    <article
                      key={m.id}
                      onPointerMove={moverCartao}
                      style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
                      className="doc-card cartao-modelo group flex min-h-[176px] min-w-0 flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`relative grid size-11 shrink-0 place-items-center rounded-xl border transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${categoria.estilo}`}
                        >
                          {m.capa_url ? (
                            <>
                              <img
                                src={m.capa_url}
                                alt=""
                                aria-hidden="true"
                                className="size-full rounded-[10px] object-cover object-top"
                              />
                              <span
                                className={`absolute -bottom-1.5 -right-1.5 grid size-6 place-items-center rounded-lg border border-border/70 bg-card ${categoria.estilo}`}
                              >
                                <Icone className="size-3.5" strokeWidth={1.8} />
                              </span>
                            </>
                          ) : (
                            <Icone className="size-5" strokeWidth={1.75} />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <Link
                            to="/modelo/$id"
                            params={{ id: m.id }}
                            className="block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                          >
                            <p className="truncate text-[15px] font-bold text-foreground group-hover:text-brand-blue-deep dark:group-hover:text-brand-blue-bright">
                              {m.nome}
                            </p>
                          </Link>
                          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                            <span className="font-semibold text-foreground/70">{tipo}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="size-3" /> {data}
                            </span>
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Opções de ${m.nome}`}
                              className="min-h-11 min-w-11 shrink-0 rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            <DropdownMenuItem asChild>
                              <Link to="/modelo/$id" params={{ id: m.id }}>
                                <ArrowRight className="size-4" /> Continuar preenchendo
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => excluir(m.id)}
                            >
                              <Trash2 className="size-4" /> Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                        <span className="inline-flex items-center gap-1 rounded-md border border-brand-blue/15 bg-brand-blue-tint px-2 py-1 text-[11px] font-semibold text-brand-blue-deep dark:border-brand-blue/25 dark:bg-brand-blue/10 dark:text-brand-blue-bright">
                          <CircleCheck className="size-3" /> Pronto
                        </span>
                        {campos > 0 ? (
                          <span className="text-[11px] text-muted-foreground">{campos} campos</span>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Preencher ${m.nome} por voz`}
                          onClick={() => startVoiceFilling(m.id)}
                          className="ml-auto min-h-11 min-w-11 rounded-xl text-muted-foreground transition-colors hover:bg-brand-blue-tint hover:text-brand-blue-deep dark:hover:bg-brand-blue/15 dark:hover:text-brand-blue-bright"
                        >
                          <Mic className="size-4" />
                        </Button>
                      </div>
                      {ultimoPreenchimento ? (
                        <p className="mt-3 flex items-center gap-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                          <Clock className="size-3 shrink-0" />
                          Último preenchimento: {ultimoPreenchimento}
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
