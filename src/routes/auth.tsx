import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Marca, SimboloFalaDoc } from "@/components/marca";
import { TemaToggle } from "@/components/tema-toggle";
import { TracosAuth } from "@/components/tracos-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { mensagemErro } from "@/lib/erros";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar no FalaDoc" },
      {
        name: "description",
        content:
          "Acesse sua conta FalaDoc para enviar documentos e preencher formulÃ¡rios falando.",
      },
      { property: "og:title", content: "Entrar no FalaDoc" },
      {
        property: "og:description",
        content: "Entre com e-mail e senha ou com sua conta Google.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();

  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [aguardandoEmail, setAguardandoEmail] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      if (sessao) {
        void navigate({ to: "/modelos", replace: true });
      }
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        void navigate({ to: "/modelos", replace: true });
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCarregando(true);

    try {
      if (modo === "criar") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: {
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) throw error;

        if (data.session) {
          toast.success("Conta criada! Bem-vindo ao FalaDoc.");
        } else {
          setAguardandoEmail(true);
          toast.success("Confirme seu e-mail para ativar a conta.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: senha,
        });

        if (error) throw error;
      }
    } catch (err) {
      toast.error(mensagemErro(err, "Não foi possÃ­vel continuar. Tente novamente."));
    } finally {
      setCarregando(false);
    }
  }

  async function entrarComGoogle() {
    setCarregando(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) throw error;
    } catch (err) {
      toast.error(mensagemErro(err, "Não foi possível entrar com o Google."));
      setCarregando(false);
    }
  }

  function alternarModo() {
    setAguardandoEmail(false);
    setModo((atual) => (atual === "entrar" ? "criar" : "entrar"));
  }

  return (
    <main className="auth-pagina relative flex min-h-screen overflow-hidden bg-brand-gray-50 text-brand-navy dark:bg-brand-navy dark:text-brand-white">
      <TracosAuth />

      <div className="absolute right-5 top-5 z-30 sm:right-8">
        <TemaToggle />
      </div>
      {/* Ãrea de apresentaÃ§Ã£o: visÃ­vel em telas maiores */}
      <section className="auth-painel-apresentacao relative z-10 hidden w-1/2 flex-col px-8 py-9 lg:flex xl:px-16">
        <div className="relative z-10 flex items-start justify-between gap-6">
          <Link
            to="/"
            aria-label="Voltar para a página inicial do FalaDoc"
            className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Marca tamanho="lg" />
          </Link>
          <span className="auth-indicador hidden xl:inline-flex">ACESSO / 001</span>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-6 xl:py-8">
          <div className="mb-4 flex items-center gap-3">
            <SimboloFalaDoc className="auth-mascote pointer-events-none w-20 shrink-0 object-contain lg:w-24 xl:w-28" />
            <span className="auth-indicador">ESTÚDIO FALADOC / DOCUMENTOS INTELIGENTES</span>
          </div>

          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-blue/20 bg-brand-white/80 px-4 py-2 text-sm font-semibold text-brand-blue-deep shadow-sm dark:border-brand-blue/25 dark:bg-brand-navy-soft/80 dark:text-brand-blue">
              <span className="flex size-6 items-center justify-center rounded-full bg-brand-blue/10 dark:bg-brand-blue/15">
                <FileText className="size-3.5" />
              </span>
              Seus documentos, de um jeito mais simples
            </div>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground xl:text-4xl">
              Menos trabalho manual.
              <span className="mt-1 block text-primary">Mais tempo para você.</span>
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground xl:text-base">
              Organize seus modelos, preencha documentos com praticidade e mantenha tudo em um só
              lugar.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:gap-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-brand-blue/15 bg-brand-white text-brand-blue-deep shadow-sm dark:border-brand-blue/25 dark:bg-brand-navy-card dark:text-brand-blue">
                  <FileText className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">Seus modelos organizados</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Encontre seus documentos com facilidade.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-brand-blue/15 bg-brand-white text-brand-blue-deep shadow-sm dark:border-brand-blue/25 dark:bg-brand-navy-card dark:text-brand-blue">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-foreground">Acesso à sua conta</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Entre com suas credenciais para acessar seus dados.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-brand-blue/20 bg-brand-white/80 p-4 shadow-sm backdrop-blur-sm dark:border-brand-blue/25 dark:bg-brand-navy-soft/80">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                <p className="text-sm leading-6 text-muted-foreground">
                  Uma experiência pensada para tornar o preenchimento e a organização de documentos
                  mais simples.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-muted-foreground">FalaDoc · 2026</p>
      </section>

      {/* Ãrea de autenticaÃ§Ã£o */}
      <section className="relative z-10 flex min-h-screen w-full items-center justify-center px-5 py-10 sm:px-8 lg:w-1/2 lg:px-12">
        <div className="relative z-10 w-full max-w-md">
          {/* Marca para dispositivos menores */}
          <div className="mb-6 flex justify-center lg:hidden">
            <Link
              to="/"
              aria-label="Voltar para a página inicial do FalaDoc"
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Marca tamanho="lg" tagline />
            </Link>
          </div>

          <div className="rounded-3xl border border-border/80 bg-brand-white/95 p-6 shadow-[0_20px_70px_-30px_rgba(11,16,38,0.45)] backdrop-blur-xl dark:border-brand-navy-border dark:bg-brand-navy-soft/95 sm:p-9">
            <div className="mb-8">
              <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-brand-blue/10 text-brand-blue-deep ring-1 ring-brand-blue/20 dark:bg-brand-navy-card dark:text-brand-blue dark:ring-brand-blue/25">
                {modo === "entrar" ? (
                  <LockKeyhole className="size-6" />
                ) : (
                  <FileText className="size-6" />
                )}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {modo === "entrar" ? "Boas-vindas de volta!" : "Crie sua conta"}
              </h1>

              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
                {modo === "entrar"
                  ? "Entre para continuar usando o FalaDoc."
                  : "Comece a organizar seus documentos com o FalaDoc."}
              </p>
            </div>

            {aguardandoEmail ? (
              <div
                role="status"
                className="rounded-2xl border border-brand-blue/25 bg-brand-blue/10 p-5"
              >
                <div className="flex size-11 items-center justify-center rounded-full bg-brand-white text-brand-blue-deep shadow-sm">
                  <Mail className="size-5" />
                </div>

                <h2 className="mt-4 font-bold text-brand-navy dark:text-brand-white">
                  Confira seu e-mail
                </h2>

                <p className="mt-2 break-words text-sm leading-6 text-brand-navy dark:text-brand-white">
                  Enviamos um link de confirmaÃ§Ã£o para <strong>{email}</strong>. Abra a mensagem
                  para ativar sua conta e depois volte aqui para entrar.
                </p>

                <Button
                  type="button"
                  className="mt-5 w-full"
                  onClick={() => {
                    setAguardandoEmail(false);
                    setModo("entrar");
                    setSenha("");
                  }}
                >
                  Voltar para o login
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            ) : (
              <form onSubmit={enviar} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-foreground">
                    E-mail
                  </Label>

                  <div className="group relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />

                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Digite seu e-mail"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12 rounded-xl border-border bg-brand-white pl-11 dark:border-brand-navy-border dark:bg-brand-navy-card dark:text-brand-white text-sm shadow-none transition-all placeholder:text-muted-foreground/70 focus-visible:border-brand-blue-deep focus-visible:ring-4 focus-visible:ring-brand-blue/20 dark:focus-visible:border-brand-blue-bright dark:focus-visible:ring-brand-blue/25"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="senha" className="text-sm font-semibold text-foreground">
                    Senha
                  </Label>

                  <div className="group relative">
                    <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />

                    <Input
                      id="senha"
                      type={mostrarSenha ? "text" : "password"}
                      autoComplete={modo === "criar" ? "new-password" : "current-password"}
                      placeholder={
                        modo === "criar"
                          ? "Crie uma senha com 6 caracteres ou mais"
                          : "Digite sua senha"
                      }
                      required
                      minLength={6}
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      className="h-12 rounded-xl border-border bg-brand-white pl-11 dark:border-brand-navy-border dark:bg-brand-navy-card dark:text-brand-white pr-12 text-sm shadow-none transition-all placeholder:text-muted-foreground/70 focus-visible:border-brand-blue-deep focus-visible:ring-4 focus-visible:ring-brand-blue/20 dark:focus-visible:border-brand-blue-bright dark:focus-visible:ring-brand-blue/25"
                    />

                    <button
                      type="button"
                      aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                      aria-pressed={mostrarSenha}
                      onClick={() => setMostrarSenha((visivel) => !visivel)}
                      className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-brand-blue/10 hover:text-brand-blue-deep dark:hover:bg-brand-navy-card dark:hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {mostrarSenha ? (
                        <EyeOff className="size-[18px]" />
                      ) : (
                        <Eye className="size-[18px]" />
                      )}
                    </button>
                  </div>

                  {modo === "criar" && (
                    <p className="text-xs leading-5 text-muted-foreground">
                      Use pelo menos 6 caracteres para sua senha.
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="cta"
                  disabled={carregando}
                  className="h-12 w-full rounded-xl text-sm font-bold shadow-lg shadow-cta/25 transition-all hover:shadow-cta/30"
                >
                  {carregando ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Aguarde...
                    </>
                  ) : (
                    <>
                      {modo === "entrar" ? "Entrar na minha conta" : "Criar minha conta"}
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {!aguardandoEmail && (
              <>
                <div className="my-6 flex items-center gap-4">
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-xs font-medium text-muted-foreground">ou continue com</span>
                  <span className="h-px flex-1 bg-border" />
                </div>

                <Button
                  type="button"
                  variant="outline"
                  disabled={carregando}
                  onClick={entrarComGoogle}
                  className="relative h-12 w-full rounded-xl border border-brand-gray-strong bg-brand-white font-medium text-brand-navy dark:border-brand-navy-border dark:bg-brand-navy-card dark:text-brand-white shadow-sm transition-all duration-200 hover:border-brand-blue/35 hover:bg-brand-blue/5 hover:shadow-md dark:hover:border-brand-blue/40 dark:hover:bg-brand-navy-card"
                >
                  {carregando ? (
                    <Loader2 className="!size-5 animate-spin" />
                  ) : (
                    <span className="inline-flex items-center justify-center gap-2.5">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                        className="!size-6 shrink-0"
                      >
                        <path
                          fill="#4285F4"
                          d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15Z"
                        />
                        <path
                          fill="#34A853"
                          d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 18l6.8-5.3Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4A20 20 0 0 0 5.8 15l6.8 5.3C14.2 15.7 18.7 12.1 24 12.1Z"
                        />
                      </svg>

                      <span>Continuar com Google</span>
                    </span>
                  )}
                </Button>

                <div className="mt-7 text-center">
                  <p className="text-sm text-muted-foreground">
                    {modo === "entrar" ? "Ainda não tem uma conta?" : "Já possui uma conta?"}
                  </p>

                  <button
                    type="button"
                    onClick={alternarModo}
                    disabled={carregando}
                    className="mt-1 inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-bold text-brand-blue-deep transition-colors hover:text-brand-blue dark:text-brand-blue dark:hover:text-brand-blue-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                  >
                    {modo === "entrar" ? "Criar uma conta agora" : "Entrar na minha conta"}
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" />
            <span>Seu acesso © protegido pelas suas credenciais.</span>
          </div>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Ao continuar, você acessa os serviços do FalaDoc.
          </p>
        </div>
      </section>
    </main>
  );
}
