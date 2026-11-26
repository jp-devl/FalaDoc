<div align="center">

<img src="assets/faladoc-mascote-oficial.png" alt="FalaDoc — seus documentos, mais simples" width="100%" />

<br />

# FalaDoc

**Seus documentos, mais simples.**

Uma aplicação web voltada a facilitar o trabalho com documentos digitais, com uma experiência simples e prática.

</div>

---

## Sobre o projeto

O **FalaDoc** é um projeto web desenvolvido com React e TypeScript, com ferramentas para trabalhar com documentos digitais. A proposta é reunir uma interface intuitiva e recursos úteis para tornar tarefas com arquivos mais simples.

## Tecnologias

- **React** — construção da interface.
- **TypeScript** — tipagem estática.
- **Vite** — ambiente de desenvolvimento e build.
- **TanStack Router / TanStack Start** — navegação e estrutura da aplicação.
- **Tailwind CSS** — estilos da interface.
- **Supabase** — serviços de backend e integração de dados.

## Executar localmente

### Pré-requisitos

- Node.js compatível com as dependências do projeto.
- npm.

### Instalação

```bash
git clone https://github.com/jp-devl/DocFly.git
cd DocFly
npm install
npm run dev
```

> O endereço do repositório e o diretório local permanecem com o nome antigo por compatibilidade; a marca aplicada é **FalaDoc**.

O terminal informará o endereço local para abrir a aplicação no navegador.

### Build de produção

```bash
npm run build
```

## Configuração de ambiente

Se o projeto utilizar Supabase no ambiente local, configure as variáveis necessárias em um arquivo `.env` local, conforme a configuração da aplicação.

> **Importante:** não envie arquivos `.env` nem credenciais privadas para o GitHub. Mantenha o `.env` ignorado pelo Git e compartilhe apenas nomes de variáveis ou um arquivo de exemplo sem valores secretos, quando necessário.

## Estrutura visual

A imagem oficial do mascote FalaDoc fica em `assets/faladoc-mascote-oficial.png`. A versão recortada usada na interface, no cabeçalho e nos favicons fica em `public/mascote-faladoc.png`.

---

<div align="center">

Feito com dedicação para simplificar o trabalho com documentos.

</div>
