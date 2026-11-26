import { useEffect, useState } from "react";
import { Check, Mic, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const CAMPOS = [
  { rotulo: "Nome", valor: "Ana Carolina Ribeiro", fala: "Qual é o seu nome completo?" },
  { rotulo: "CPF", valor: "123.456.789-00", fala: "Qual é o seu CPF?" },
  { rotulo: "Empresa", valor: "Studio Aurora Ltda.", fala: "Qual é o nome da empresa?" },
];

/** Demonstração animada: um mini contrato sendo preenchido por voz. */
export function DemoVoz() {
  const [etapa, setEtapa] = useState(0);
  const [digitado, setDigitado] = useState("");
  const [pausado, setPausado] = useState(false);
  const [movimentoReduzido, setMovimentoReduzido] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizar = () => setMovimentoReduzido(media.matches);
    atualizar();
    media.addEventListener("change", atualizar);
    return () => media.removeEventListener("change", atualizar);
  }, []);

  useEffect(() => {
    if (pausado || movimentoReduzido) return;

    const atual = CAMPOS[etapa % CAMPOS.length];
    if (!atual) return;

    let i = 0;
    setDigitado("");
    const escrever = window.setInterval(() => {
      i += 1;
      setDigitado(atual.valor.slice(0, i));
      if (i >= atual.valor.length) window.clearInterval(escrever);
    }, 55);
    const proximo = window.setTimeout(() => setEtapa((e) => e + 1), 4200);

    return () => {
      window.clearInterval(escrever);
      window.clearTimeout(proximo);
    };
  }, [etapa, pausado, movimentoReduzido]);

  const indiceAtivo = etapa % CAMPOS.length;
  const ciclo = Math.floor(etapa / CAMPOS.length);
  const campoAtivo = CAMPOS[indiceAtivo];
  const animando = !pausado && !movimentoReduzido;
  const completo = (indice: number) => movimentoReduzido || ciclo > 0 || indice < indiceAtivo;
  const preenchidos = CAMPOS.filter((_, i) => completo(i)).length;

  return (
    <div className="relative isolate overflow-hidden border-y border-on-ink/12 py-2">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 size-[460px] rounded-full bg-editorial-accent/15 blur-[120px]"
      />

      <div className="relative">
        {/* Barra superior */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-on-ink/12 pb-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full border border-on-ink/15 text-on-ink/80">
              <Mic className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-on-ink">FalaDoc Voice</p>
              <p className="mt-0.5 text-[11px] text-on-ink/60">Demonstração interativa</p>
            </div>
          </div>

          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-full border border-editorial-accent/25 bg-editorial-accent/10 px-3 py-1.5 text-[11px] font-medium text-editorial-ink"
          >
            <span className="relative flex size-2">
              {animando && (
                <span className="voza-mic-onda !inset-[-3px] !bg-editorial-accent/60" aria-hidden />
              )}
              <span className="size-2 rounded-full bg-editorial-accent" />
            </span>
            {pausado ? "Prévia pausada" : movimentoReduzido ? "Prévia estática" : "Sistema ouvindo"}
          </span>
        </div>

        {/* Corpo: conversa + documento */}
        <div className="mt-8 grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
          <div className="flex flex-col justify-between border-l border-on-ink/12 pl-6 sm:pl-10">
            <div>
              <p className="editorial-eyebrow text-on-ink/60">Preenchimento por voz</p>
              <h3 className="mt-5 text-3xl font-extrabold leading-[0.95] tracking-[-0.05em] text-on-ink sm:text-4xl">
                Fale.
                <br />
                <span className="font-editorial font-normal italic text-editorial-ink">
                  O documento responde.
                </span>
              </h3>
              <p className="mt-5 max-w-sm text-sm leading-6 text-on-ink/65">
                O FalaDoc pergunta, você responde falando e cada dado aparece no lugar certo do
                arquivo original.
              </p>
            </div>

            <div className="theme-surface mt-10 rounded-[1.25rem] border border-on-ink/12 bg-on-ink/[0.035] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="editorial-eyebrow text-on-ink/60">Conversa com o FalaDoc</p>
                <span className="font-editorial text-sm text-editorial-ink">
                  0{Math.min(indiceAtivo + 1, CAMPOS.length)} / 0{CAMPOS.length}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-3">
                <span
                  className={`relative grid size-10 shrink-0 place-items-center rounded-full bg-editorial-ink text-on-editorial-ink ${
                    animando ? "voza-mic-ouvindo" : ""
                  }`}
                >
                  {animando && (
                    <span className="voza-mic-onda !bg-editorial-accent/55" aria-hidden />
                  )}
                  <Mic className="relative size-4" />
                </span>
                <div>
                  <p className="editorial-eyebrow text-on-ink/60">FalaDoc pergunta</p>
                  <p className="mt-1 text-sm font-medium text-on-ink/85">{campoAtivo?.fala}</p>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-editorial-accent/25 bg-editorial-accent/10 px-4 py-2.5">
                  <p className="editorial-eyebrow text-editorial-ink">Você responde</p>
                  <p className="mt-1 text-sm font-medium text-on-ink">
                    {digitado ||
                      (movimentoReduzido ? (
                        campoAtivo?.valor
                      ) : (
                        <span className="text-on-ink/60">falando…</span>
                      ))}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex h-8 items-center justify-center gap-1.5" aria-hidden="true">
                {Array.from({ length: 20 }, (_, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full bg-editorial-accent/80 ${
                      animando ? "voza-onda-barra" : ""
                    }`}
                    style={{
                      height: `${8 + ((i * 13) % 19)}px`,
                      animationDelay: `${(i % 5) * 110}ms`,
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Pausar demonstração"
                aria-pressed={pausado}
                onClick={() => setPausado((valor) => !valor)}
                className="h-9 rounded-full border border-on-ink/15 px-3 text-[11px] text-on-ink/75 hover:bg-on-ink/5 hover:text-on-ink"
              >
                {pausado ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                {pausado ? "Retomar" : "Pausar"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEtapa(0);
                  setDigitado("");
                  setPausado(false);
                }}
                className="h-9 rounded-full border border-on-ink/15 px-3 text-[11px] text-on-ink/75 hover:bg-on-ink/5 hover:text-on-ink"
              >
                <RotateCcw className="size-3.5" />
                Reiniciar
              </Button>
              <span className="text-[10px] text-on-ink/60">Prévia animada</span>
            </div>
          </div>

          {/* Documento */}
          <div className="theme-surface overflow-hidden rounded-[1.5rem] bg-surface-document p-5 text-on-document sm:p-7">
            <div className="flex items-center justify-between gap-3 border-b border-on-document/10 pb-4">
              <div>
                <p className="editorial-eyebrow text-on-document/60">
                  Documento original · contrato.pdf
                </p>
                <h3 className="mt-1 text-sm font-semibold text-on-document">
                  Contrato de prestação
                </h3>
              </div>
              <span className="rounded-full bg-editorial-ink/10 px-2.5 py-1 text-[10px] font-semibold text-editorial-ink">
                Em preenchimento
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Campos preenchidos"
              aria-valuemin={0}
              aria-valuemax={CAMPOS.length}
              aria-valuenow={preenchidos}
              className="mt-4 h-1 overflow-hidden rounded-full bg-on-document/10"
            >
              <span
                className="voza-progresso-fill block h-full rounded-full bg-brand-blue-deep"
                style={{ width: `${(preenchidos / CAMPOS.length) * 100}%` }}
              />
            </div>

            <div className="mt-4">
              {CAMPOS.map((campo, i) => {
                const ativo = i === indiceAtivo && animando;
                const pronto = completo(i);

                return (
                  <div
                    key={campo.rotulo}
                    className={`grid grid-cols-[5rem_1fr] items-end gap-3 border-b border-on-document/10 py-3 transition-colors sm:grid-cols-[7rem_1fr] ${
                      ativo ? "bg-brand-blue-deep/[0.06]" : ""
                    }`}
                  >
                    <span className="editorial-eyebrow pb-1 text-on-document/60">
                      {campo.rotulo}
                    </span>
                    <div className="relative min-w-0 pb-1">
                      <div
                        className={`min-h-6 text-sm font-medium ${pronto ? "text-on-document" : "text-on-document/60"}`}
                      >
                        {ativo ? (
                          <>
                            {digitado}
                            <span className="terminal-cursor ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-brand-blue-deep" />
                          </>
                        ) : pronto ? (
                          campo.valor
                        ) : (
                          "Aguardando resposta..."
                        )}
                      </div>
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 h-px ${
                          pronto ? "w-full bg-brand-blue-deep/60" : "w-1/2 bg-on-document/15"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-on-document/10 pt-4">
              <span className="text-[10px] font-medium text-on-document/60">
                Estrutura original preservada
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-editorial-ink">
                <Check className="size-3.5" />
                FalaDoc
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {CAMPOS.filter((_, i) => completo(i))
          .map((campo) => `${campo.rotulo}: ${campo.valor}.`)
          .join(" ")}
      </p>
    </div>
  );
}
