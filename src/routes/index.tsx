import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useState, type CSSProperties } from "react";
import {
  Mic,
  FileText,
  ShieldCheck,
  ArrowRight,
  FileCheck2,
  Waves,
  Brain,
  Zap,
  Sparkles,
  ClipboardList,
  Building2,
  Receipt,
  PenLine,
  Files,
  Menu,
  X,
  Check,
  ArrowUpRight,
  MoveDown,
  ScanLine,
} from "lucide-react";
import { Marca } from "@/components/marca";
import { Button } from "@/components/ui/button";
import { TemaToggle } from "@/components/tema-toggle";
import { DemoVoz } from "@/components/demo-voz";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useScrollStory } from "@/hooks/use-scroll-story";

const ThreeDocumentScene = lazy(() =>
  import("@/components/ThreeDocumentScene").then((module) => ({
    default: module.ThreeDocumentScene,
  })),
);
import { useSessao } from "@/lib/sessao";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FalaDoc — preencha documentos com sua voz" },
      {
        name: "description",
        content:
          "Preencha documentos com sua voz, sem perder o formato original. Envie Word, PDF ou imagem e baixe o arquivo preenchido.",
      },
      { property: "og:title", content: "FalaDoc — preencha documentos com sua voz" },
      {
        property: "og:description",
        content:
          "Preencha documentos com sua voz, sem perder o formato original. Seu arquivo continua sendo seu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const PASSOS = [
  {
    icon: FileText,
    titulo: "Envie",
    texto: "Arraste seu documento em Word, PDF ou foto.",
  },
  {
    icon: ScanLine,
    titulo: "O FalaDoc identifica",
    texto: "Lacunas, rótulos e tabelas são reconhecidos automaticamente.",
  },
  {
    icon: Mic,
    titulo: "Você fala",
    texto: "Responda falando; cada dado cai na linha certa.",
  },
  {
    icon: Sparkles,
    titulo: "O arquivo é preenchido",
    texto: "As respostas são aplicadas ao documento, campo por campo.",
  },
  {
    icon: FileCheck2,
    titulo: "Você baixa o final",
    texto: "O arquivo mantém sua estrutura original. O enviado fica intacto.",
  },
];

const RECURSOS = [
  {
    icon: Zap,
    titulo: "Preenchimento por voz",
    texto: "Fale naturalmente e veja os campos sendo completados na hora.",
  },
  {
    icon: FileCheck2,
    titulo: "Seu arquivo original",
    texto: "O FalaDoc preenche o próprio arquivo enviado, em vez de recriar outro.",
  },
  {
    icon: Brain,
    titulo: "Campos identificados sozinhos",
    texto: "Lacunas, rótulos e tabelas são reconhecidos automaticamente.",
  },
  {
    icon: ShieldCheck,
    titulo: "Seus documentos",
    texto: "Arquivos e respostas ficam privados, visíveis apenas na sua conta.",
  },
];

const USOS = [
  { icon: FileText, nome: "Currículos" },
  { icon: ClipboardList, nome: "Formulários" },
  { icon: Building2, nome: "Documentos empresariais" },
  { icon: Receipt, nome: "Fichas" },
  { icon: PenLine, nome: "Contratos" },
  { icon: Files, nome: "Documentos administrativos" },
];

const TRILHA = [
  { numero: "01", texto: "Envie seu arquivo" },
  { numero: "02", texto: "Responda por voz" },
  { numero: "03", texto: "Baixe preenchido" },
];

function Landing() {
  const { session } = useSessao();
  const destino = session ? "/modelos" : "/auth";
  const [menuAberto, setMenuAberto] = useState(false);
  useScrollReveal();
  useScrollStory();

  const classeLinkNav =
    "nav-link relative inline-flex w-fit items-center rounded-sm transition-[color,text-shadow] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent";

  const links = (
    <>
      <a href="#como-funciona" data-nav-section="como-funciona" className={classeLinkNav}>
        Como funciona
      </a>
      <a href="#recursos" data-nav-section="recursos" className={classeLinkNav}>
        Recursos
      </a>
      <Link to={destino} className={classeLinkNav}>
        Meus documentos
      </Link>
    </>
  );

  return (
    <main className="min-h-screen bg-surface-paper" data-story-root>
      <header className="sticky top-0 z-50 border-b border-border/50 bg-surface-paper/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-5 px-5 py-3.5 sm:px-8 lg:px-12">
          <Link
            to="/"
            className="faladoc-marca-link focus-visible:outline-none"
            aria-label="FalaDoc — página inicial"
          >
            <Marca tamanho="sm" />
          </Link>

          <nav className="hidden items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground md:flex">
            {links}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <TemaToggle />
            <Button
              asChild
              size="sm"
              variant="ghost"
              className="nav-entrar hidden h-9 rounded-full px-3 text-xs sm:inline-flex"
            >
              <Link to={destino}>{session ? "Minha conta" : "Entrar"}</Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="cta"
              className="nav-cta hidden h-9 rounded-full px-4 text-xs sm:inline-flex"
            >
              <Link to={destino}>
                Começar agora <ArrowUpRight className="!size-3.5" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuAberto}
              className="size-9 rounded-full md:hidden"
              onClick={() => setMenuAberto((v) => !v)}
            >
              {menuAberto ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>
          </div>
        </div>

        {menuAberto && (
          <nav
            onClick={() => setMenuAberto(false)}
            className="animate-fade-in flex flex-col gap-4 border-t border-border/60 px-5 py-5 text-sm font-medium text-muted-foreground md:hidden"
          >
            {links}
            <div className="mt-1 flex gap-2">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="nav-entrar flex-1 rounded-full"
              >
                <Link to={destino}>{session ? "Minha conta" : "Entrar"}</Link>
              </Button>
              <Button asChild size="sm" variant="cta" className="nav-cta flex-1 rounded-full">
                <Link to={destino}>Começar agora</Link>
              </Button>
            </div>
          </nav>
        )}
      </header>

      <div
        aria-hidden="true"
        data-story-rail
        className="story-rail pointer-events-none fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
      >
        <span className="story-rail__linha">
          <span className="story-rail__progresso" />
        </span>
      </div>

      {/* HERO — manchete editorial + produto em cena */}
      <section
        className="section-paper relative isolate overflow-hidden"
        data-story-section
        data-story-phase="arquivo"
        data-story-beam
      >
        <div className="mx-auto max-w-[1400px] px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-b border-on-paper/12 pb-5">
            <p className="editorial-eyebrow text-on-paper/60">
              FalaDoc <span className="mx-2 text-editorial-ink">/</span> 001 — Documentos
              inteligentes
            </p>
            <p className="editorial-eyebrow text-on-paper/60">Word · PDF · Imagem · Voz</p>
          </div>

          <h1 className="mt-8 text-[3rem] font-extrabold leading-[0.92] tracking-[-0.06em] text-on-paper sm:mt-12 sm:text-[5.5rem] lg:text-[7rem] xl:text-[7.75rem]">
            <span className="display-line">
              <span style={{ animationDelay: "60ms" }}>Documentos,</span>
            </span>
            <span className="display-line sm:ml-[6vw]">
              <span style={{ animationDelay: "160ms" }}>preenchidos</span>
            </span>
            <span className="display-line text-right">
              <span
                className="font-editorial font-normal italic tracking-[-0.04em] text-editorial-ink"
                style={{ animationDelay: "260ms" }}
              >
                pela sua voz.
              </span>
            </span>
          </h1>

          <div className="relative mt-6 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
            <div className="relative z-20 lg:pt-10" data-reveal>
              <p className="max-w-xl text-base leading-8 text-on-paper/65 sm:text-lg">
                Envie seu arquivo. O FalaDoc identifica os campos, conversa com você e preenche o
                documento original — preservando sua estrutura.
              </p>

              <div className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  variant="cta"
                  className="group h-14 w-full gap-3 rounded-full px-7 text-base sm:w-auto"
                >
                  <Link to={destino}>
                    <Mic className="!size-5" />
                    Começar a preencher
                    <ArrowRight className="!size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <a
                  href="#experimente"
                  className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-on-paper/70 underline decoration-on-paper/25 underline-offset-8 transition-colors hover:text-editorial-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent"
                >
                  Ver em ação
                  <ArrowUpRight className="size-4" />
                </a>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-on-paper/65">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="size-4 text-editorial-ink" />
                  Documentos privados
                </span>
                <span className="inline-flex items-center gap-2">
                  <FileText className="size-4 text-editorial-ink" />
                  Word, PDF e imagens
                </span>
              </div>
            </div>

            <div
              className="relative z-10 lg:mt-2"
              data-reveal
              style={{ "--reveal-delay": "120ms" } as CSSProperties}
            >
              <div
                data-story-stage
                className="editorial-stage relative isolate overflow-hidden rounded-[1.75rem] border border-on-paper/10 bg-surface-ink p-2 shadow-[0_45px_120px_-55px_rgba(11,16,38,0.65)] sm:rounded-[2.25rem] sm:p-3"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-4 top-1 z-0 font-editorial text-[9rem] leading-none text-on-ink/5 sm:text-[13rem]"
                >
                  01
                </span>
                <img
                  src="/mascote-faladoc.png"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="faladoc-mascote-hero pointer-events-none absolute -bottom-3 left-1 z-20 w-28 object-contain sm:w-40 lg:w-48"
                />
                <div className="relative z-10">
                  <Suspense
                    fallback={
                      <div className="h-[380px] animate-pulse rounded-[1.4rem] bg-on-ink/5 sm:h-[500px] lg:h-[560px]" />
                    }
                  >
                    <ThreeDocumentScene />
                  </Suspense>
                </div>
                <div className="pointer-events-none absolute left-5 top-5 z-20 rounded-full border border-on-ink/15 bg-surface-ink/70 px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-on-ink/70 backdrop-blur sm:left-7 sm:top-7">
                  ESTÚDIO FALADOC / DOCUMENTO 01
                </div>
                <div className="pointer-events-none absolute bottom-5 right-5 z-20 rounded-full bg-brand-blue-deep px-3.5 py-2 text-[10px] font-semibold tracking-[0.12em] text-brand-white sm:bottom-7 sm:right-7">
                  ESTRUTURA ORIGINAL PRESERVADA
                </div>
              </div>
              <p className="mt-4 text-center text-xs tracking-wide text-on-paper/65">
                Seu documento. Sua voz. Pronto para usar.
              </p>
            </div>
          </div>
        </div>

        <a
          href="#como-funciona"
          className="group mt-14 block border-y border-on-paper/12 transition-colors hover:border-editorial-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-editorial-accent/40"
        >
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-5 editorial-eyebrow text-on-paper/65 sm:px-8 lg:px-12">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-7">
              {TRILHA.map((passo, i) => (
                <span
                  key={passo.numero}
                  data-story-step={i === 0 ? "arquivo" : i === 1 ? "voz" : "resultado"}
                  className="flex items-center gap-4"
                >
                  {i > 0 && <span aria-hidden="true" className="h-px w-5 bg-on-paper/20" />}
                  <span className="transition-colors group-hover:text-editorial-ink">
                    <span className="mr-2 font-editorial text-base normal-case tracking-normal text-editorial-ink">
                      {passo.numero}
                    </span>
                    {passo.texto}
                  </span>
                </span>
              ))}
            </div>
            <span className="inline-flex items-center gap-2 text-on-paper/65 transition-colors group-hover:text-editorial-ink">
              Ver o processo <MoveDown className="size-3.5" />
            </span>
          </div>
        </a>
      </section>

      {/* DEMONSTRAÇÃO — a tecnologia em ação */}
      <section
        id="experimente"
        className="section-ink relative isolate scroll-mt-20 overflow-hidden py-20 sm:py-28"
        data-story-section
        data-story-phase="voz"
        data-story-beam
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-52 top-1/3 size-[560px] -translate-y-1/2 rounded-full bg-editorial-accent/10 blur-[130px]"
        />
        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
            <div>
              <p className="editorial-eyebrow text-editorial-ink">02 / Em ação</p>
              <h2 className="mt-5 text-[2.9rem] font-extrabold leading-[0.9] tracking-[-0.06em] text-on-ink sm:text-6xl lg:text-7xl">
                A voz{" "}
                <span className="font-editorial font-normal italic text-editorial-ink">vira</span>
                <br />
                documento.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-on-ink/65 sm:text-base">
              Uma prévia de como o FalaDoc identifica os campos e acompanha suas respostas. Tudo de
              forma natural, sem reconstruir o arquivo original.
            </p>
          </div>

          <div className="mt-14" data-reveal style={{ "--reveal-delay": "100ms" } as CSSProperties}>
            <DemoVoz />
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA — clareza com personalidade */}
      <section
        id="como-funciona"
        className="section-paper scroll-mt-20 py-20 sm:py-28"
        data-story-section
        data-story-phase="preenchimento"
      >
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div data-reveal>
              <p className="editorial-eyebrow text-editorial-ink">
                03 / Cinco movimentos. Nada de digitar.
              </p>
              <h2 className="mt-5 text-[3rem] font-extrabold leading-[0.92] tracking-[-0.06em] text-on-paper sm:text-6xl">
                Do arquivo
                <br />
                <span className="font-editorial font-normal italic text-editorial-ink">
                  ao pronto.
                </span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-7 text-on-paper/60 sm:text-base">
                O processo inteiro acontece em uma conversa. Você cuida das respostas; o FalaDoc
                cuida de cada linha do documento.
              </p>
              <div className="mt-10 hidden items-center gap-3 text-xs text-on-paper/65 lg:flex">
                <span className="h-px w-16 bg-on-paper/20" />
                Cinco movimentos, um único arquivo.
              </div>
            </div>

            <ol className="border-t border-on-paper/12">
              {PASSOS.map((p, i) => (
                <li
                  key={p.titulo}
                  data-reveal
                  data-story-index={i}
                  style={{ "--reveal-delay": `${i * 65}ms` } as CSSProperties}
                  className="group grid grid-cols-[3rem_1fr] gap-5 border-b border-on-paper/12 py-6 transition-colors hover:bg-surface-ink/[0.025] sm:grid-cols-[4.5rem_1fr_auto] sm:items-center sm:gap-8 sm:px-4"
                >
                  <span className="font-editorial text-3xl leading-none text-on-paper/65 transition-colors group-hover:text-editorial-ink sm:text-4xl">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-on-paper sm:text-xl">
                      {p.titulo}
                    </h3>
                    <p className="mt-1.5 max-w-xl text-sm leading-6 text-on-paper/65">{p.texto}</p>
                  </div>
                  <p.icon className="hidden size-6 text-editorial-ink/70 sm:block" />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* RECURSOS — apresentação editorial */}
      <section
        id="recursos"
        className="section-ink relative isolate scroll-mt-20 overflow-hidden py-20 sm:py-28"
        data-story-section
        data-story-phase="resultado"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-20 size-[520px] rounded-full bg-editorial-accent/[0.07] blur-[130px]"
        />
        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16" data-reveal>
            <div>
              <p className="editorial-eyebrow text-editorial-ink">
                04 / Tudo que o FalaDoc faz por você
              </p>
              <h2 className="mt-5 text-[3rem] font-extrabold leading-[0.92] tracking-[-0.06em] text-on-ink sm:text-6xl">
                Precisão que
                <br />
                <span className="font-editorial font-normal italic text-editorial-ink">
                  parece simples.
                </span>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-7 text-on-ink/65 sm:text-base">
                Um fluxo enxuto por fora, muita inteligência por dentro. Cada recurso existe para
                tirar um trabalho repetitivo da sua mesa.
              </p>

              <div className="mt-12 grid gap-8 sm:grid-cols-2">
                {RECURSOS.slice(0, 2).map((r) => (
                  <div key={r.titulo} className="border-t border-on-ink/15 pt-5">
                    <r.icon className="size-5 text-editorial-ink" />
                    <h3 className="mt-5 text-base font-bold text-on-ink">{r.titulo}</h3>
                    <p className="mt-2 text-sm leading-6 text-on-ink/65">{r.texto}</p>
                  </div>
                ))}
              </div>
            </div>

            <div data-reveal style={{ "--reveal-delay": "120ms" } as CSSProperties}>
              <div className="rounded-[1.75rem] bg-surface-document theme-surface p-6 text-on-document shadow-[0_40px_100px_-50px_rgba(11,16,38,0.7)] sm:p-8">
                <p className="editorial-eyebrow text-on-document/65">O arquivo original, intacto</p>
                <h3 className="mt-3 font-editorial text-3xl leading-tight sm:text-4xl">
                  Seu documento continua sendo seu.
                </h3>
                <p className="mt-3 max-w-lg text-sm leading-6 text-on-document/60">
                  O FalaDoc preenche o arquivo original em vez de recriar um documento diferente.
                  Ele preserva a estrutura e o layout original sempre que possível.
                </p>

                <div className="mt-7 grid items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-4">
                  <MiniFolha titulo="Antes" preenchido={false} />
                  <div
                    aria-hidden="true"
                    className="flex items-center justify-center text-editorial-ink"
                  >
                    <MoveDown className="size-5 sm:hidden" />
                    <ArrowRight className="hidden size-5 sm:block" />
                  </div>
                  <MiniFolha titulo="Depois" preenchido />
                </div>
                <p className="mt-4 font-editorial text-xl text-on-document/65">
                  Mesmo arquivo, mesma estrutura. Só os campos mudam.
                </p>

                <ul className="mt-7 space-y-2.5 border-t border-on-document/10 pt-6 text-sm text-on-document/70">
                  {[
                    "O arquivo enviado é a fonte de verdade",
                    "Logo, cabeçalho e tabelas continuam no lugar",
                    "Você baixa uma cópia preenchida, o original fica intacto",
                  ].map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-editorial-ink" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-16 grid gap-px border-y border-on-ink/12 sm:grid-cols-2">
            {RECURSOS.slice(2).map((r, i) => (
              <div
                key={r.titulo}
                data-reveal
                style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
                className="group border-on-ink/12 py-8 sm:px-8 sm:first:border-r sm:last:border-l"
              >
                <div className="flex items-center justify-between gap-4">
                  <r.icon className="size-5 text-editorial-ink" />
                  <span className="font-editorial text-2xl text-on-ink/45">0{i + 3}</span>
                </div>
                <h3 className="mt-8 text-xl font-bold tracking-tight text-on-ink">{r.titulo}</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-on-ink/65">{r.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* APLICAÇÕES — índice tipográfico */}
      <section className="section-paper py-16 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div data-reveal>
              <p className="editorial-eyebrow text-editorial-ink">05 / Aplicações</p>
              <h2 className="mt-5 text-[2.75rem] font-extrabold leading-[0.94] tracking-[-0.06em] text-on-paper sm:text-5xl">
                Feito para
                <br />
                documentos reais.
              </h2>
            </div>

            <ul className="grid self-end sm:grid-cols-2 lg:grid-cols-3">
              {USOS.map((u, i) => (
                <li
                  key={u.nome}
                  data-reveal
                  style={{ "--reveal-delay": `${i * 55}ms` } as CSSProperties}
                  className="group flex items-center justify-between gap-4 border-t border-on-paper/12 py-6 pr-6 transition-colors hover:text-editorial-ink sm:[&:nth-child(2n)]:border-l sm:[&:nth-child(2n)]:pl-6 lg:[&:nth-child(2n)]:border-l-0 lg:[&:nth-child(2n)]:pl-0 lg:[&:not(:first-child)]:border-l lg:pl-6"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <u.icon className="size-5 shrink-0 text-editorial-ink" />
                    <span className="truncate text-sm font-semibold text-on-paper transition-colors group-hover:text-editorial-ink">
                      {u.nome}
                    </span>
                  </span>
                  <span className="font-editorial text-xl text-on-paper/65">0{i + 1}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA FINAL — encerramento cinematográfico */}
      <section
        className="section-ink relative isolate overflow-hidden py-24 sm:py-32"
        data-story-section
        data-story-phase="final"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-52 top-1/2 size-[620px] -translate-y-1/2 rounded-full bg-editorial-accent/10 blur-[140px]"
        />
        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12" data-reveal>
          <p className="editorial-eyebrow text-editorial-ink">06 / Comece agora</p>
          <h2 className="mt-6 text-[3.4rem] font-extrabold leading-[0.88] tracking-[-0.07em] text-on-ink sm:text-8xl lg:text-[9rem]">
            <span className="block">Pare de digitar.</span>
            <span className="block font-editorial font-normal italic text-editorial-ink">
              Comece a falar.
            </span>
          </h2>
          <div className="mt-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              variant="cta"
              className="group h-14 gap-3 rounded-full px-8 text-base"
            >
              <Link to={destino}>
                <Mic className="!size-5" />
                Começar agora
                <ArrowUpRight className="!size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Button>
            <p className="max-w-sm text-sm leading-6 text-on-ink/65">
              Envie seu primeiro documento e veja o FalaDoc preencher por você.
            </p>
          </div>
        </div>
      </section>

      <footer className="section-paper border-t border-on-paper/12 py-8">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-on-paper/65 sm:px-8 lg:px-12">
          <span className="[&_.text-foreground]:text-on-paper">
            <Marca tamanho="sm" />
          </span>
          <span>Preencha documentos com sua voz, sem perder o formato original.</span>
        </div>
      </footer>
    </main>
  );
}

/** Miniatura de folha usada na comparação antes / depois. */
function MiniFolha({ titulo, preenchido }: { titulo: string; preenchido: boolean }) {
  const linhas = preenchido
    ? ["Ana Carolina Ribeiro", "123.456.789-00", "Studio Aurora Ltda.", "12/03/2026"]
    : ["", "", "", ""];

  return (
    <div className="theme-surface overflow-hidden rounded-xl border border-on-document/12 bg-surface-document p-4 transition-colors">
      <div className="flex items-center justify-between gap-3 border-b border-on-document/10 pb-3">
        <span className="editorial-eyebrow text-on-document/65">{titulo}</span>
        <span
          aria-hidden="true"
          className={`h-1.5 w-10 rounded-full ${preenchido ? "bg-brand-blue-deep" : "bg-on-document/20"}`}
        />
      </div>

      <div className="mt-4">
        <span aria-hidden="true" className="block h-2 w-3/5 rounded-full bg-on-document/20" />
        <span
          aria-hidden="true"
          className="mt-2 block h-1.5 w-2/5 rounded-full bg-on-document/10"
        />
        <div aria-hidden="true" className="my-4 h-px bg-on-document/10" />

        <dl className="space-y-2.5">
          {["Nome", "CPF", "Empresa", "Data"].map((rotulo, i) => (
            <div key={rotulo} className="flex items-baseline gap-2.5">
              <dt className="w-[3.25rem] shrink-0 text-[10px] text-on-document/60">{rotulo}</dt>
              <dd
                data-story-campo={preenchido ? "" : undefined}
                style={preenchido ? ({ "--campo-indice": i } as CSSProperties) : undefined}
                className="relative min-w-0 flex-1 pb-1 text-[11px] font-medium text-on-document"
              >
                {preenchido ? linhas[i] : <span className="block h-px w-full bg-on-document/25" />}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 h-px w-full ${
                    preenchido ? "bg-brand-blue-deep/70" : "bg-transparent"
                  }`}
                />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-on-document/10 pt-3">
        <span aria-hidden="true" className="h-1.5 w-14 rounded-full bg-on-document/10" />
        <span
          className={`font-editorial text-base ${preenchido ? "text-editorial-ink" : "text-on-document/60"}`}
        >
          {preenchido ? "Pronto" : "Aguardando"}
        </span>
      </div>
    </div>
  );
}
