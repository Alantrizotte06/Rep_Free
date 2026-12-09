# Empresa — Vedações & Gaxetas Industriais

Site institucional e portal de cotações da Empresa, migrado de páginas HTML estáticas para
**React (Vite)** com uma **API Express + PostgreSQL (Supabase)** que armazena os formulários enviados.
O layout é o mesmo das páginas originais em HTML, e os endereços antigos (`/sobre.html` etc.)
redirecionam para as rotas novas.

## Estrutura

```
package.json  scripts da raiz (install:all, dev, build, start, typecheck)
scripts/dev.mjs  sobe API e site juntos no `npm run dev`
render.yaml   blueprint do deploy no Render
frontend/   React 18 + React Router + Tailwind CSS 3 (Vite)
  public/img/       logos e fotos
  src/pages/        Home, Sobre, Produtos, Usinagem, Orcamento, Contato
  src/pages/admin/  AdminCalculo (painel /admin/calculo)
  src/components/   Header, variações de rodapé, ThemeToggle e RouteEffects (troca de página e CSS da rota)
  src/hooks/        usePageMeta (título/classe do body) e useTema (tema claro/escuro)
  src/lib/api.js    cliente da API
  src/styles/       CSS por rota (ver "CSS do Tailwind por rota") e motion.css (animações)
backend/    API Express + PostgreSQL (driver pg) em TypeScript
  scripts/dev.mjs   tsc --watch + node --watch no desenvolvimento
  src/server.ts     app Express, rotas, servir o build do React e tratamento de erros
  src/config.ts     variáveis de ambiente e caminhos
  src/db.ts         conexão (DATABASE_URL), esquema das tabelas e transações
  src/upload.ts     multer: tipos e tamanho dos anexos
  src/util.ts       helpers das rotas e proteção por ADMIN_TOKEN
  src/types/        tipos das tabelas do banco (models.ts)
  src/calculo/      cálculo de custo/preço da usinagem CNC (parametros, motor, repositorio no banco)
  src/routes/       contatos, usinagem, cotacoes, anexos, calculo
  src/migrar-sqlite.ts  cópia única dos dados do antigo SQLite para o PostgreSQL
  data/uploads/     anexos enviados (criado automaticamente, fora do git)
```

## Requisitos

- Node.js **22.13+** (o backend em TypeScript é compilado com `tsc` para `backend/dist`)
- Um banco **PostgreSQL 13+** — por padrão o do [Supabase](https://supabase.com)
- npm do próprio Linux/WSL (não use o npm do Windows dentro do WSL: pacotes como o esbuild/Vite falham)

## Banco de dados (Supabase)

1. No Supabase, abra o projeto em **Project Settings → Database → Connection string** e copie a URI
   do **Session pooler** (porta 5432) ou da conexão direta. O backend é um servidor Node que fica
   ligado, então não precisa do *Transaction pooler* (porta 6543).
2. Copie `backend/.env.example` para `backend/.env` e preencha `DATABASE_URL` (troque
   `[YOUR-PASSWORD]` pela senha do banco; caracteres especiais precisam de URL-encode) e `ADMIN_TOKEN`.
3. Ao iniciar, a API cria as tabelas que faltarem. Todas ficam com **RLS ligado e sem políticas**:
   a API REST pública do Supabase (chave `anon`) não lê nem grava nada; só o backend, que conecta
   como dono das tabelas, tem acesso. Não crie políticas abertas para essas tabelas.
4. Para trazer os dados do antigo SQLite (`backend/data/app.db`), rode uma vez:

   ```bash
   npm run migrar:sqlite --prefix backend
   ```

   O script mantém IDs, protocolos e datas, e se recusa a rodar se o PostgreSQL já tiver dados.

Os anexos (desenhos enviados) continuam em `backend/data/uploads`, no disco do servidor.

## Como rodar

```bash
npm run install:all      # instala backend e frontend
npm run dev              # API em http://localhost:3001 + site em http://localhost:5180
```

O Vite encaminha `/api` para a API. Para produção:

```bash
npm run build            # compila o backend (backend/dist) e gera frontend/dist
npm start                # a API serve o site e a API na porta 3001
```

Checagem de tipos do backend: `npm run typecheck`.

Variáveis de ambiente do backend (`backend/.env`, ver `.env.example`): `DATABASE_URL` (obrigatória),
`ADMIN_TOKEN`, e opcionais `SOMENTE_ADMIN` (ver abaixo), `DATABASE_SSL` (vazio = SSL ligado, exceto localhost), `DATABASE_POOL_MAX` (5),
`APP_TZ` (America/Sao_Paulo, fuso das datas exibidas), `PORT` (3001), `DATA_DIR` (backend/data) e `UPLOAD_DIR`.

## Modo somente admin

Para o cliente que vai usar **só o painel** (sem o site público e a página de Orçamento), defina
`SOMENTE_ADMIN=true` no servidor. Nada muda no banco nem no painel em si:

- toda página do site (`/`, `/orcamento`, `/contato.html`, ...) redireciona para `/admin/calculo`;
- as rotas públicas (`POST /api/contatos`, `/api/usinagem`, `/api/cotacoes`, `/api/calculo/estimativa` e
  `GET /api/cotacoes/proximo-protocolo`) passam a exigir `ADMIN_TOKEN`: ninguém envia formulários de fora;
- o painel esconde o "Ver site", e os textos deixam de citar a página de Orçamento;
- as cotações são abertas pelo botão **Nova cotação** da aba Cotações (cliente, itens, anexos), com a mesma
  numeração `CQ-AAAA-NNNNN`, e seguem o fluxo normal (aceitar, aguardar material, concluir com baixa de buchas).

`GET /api/config` informa o modo ao front (`{ "somenteAdmin": true }`). Sem a variável (ou `false`), tudo
funciona como antes.

## Deploy no Render

O [`render.yaml`](render.yaml) descreve um único **Web Service** (site + API). No Render:
**New → Blueprint**, escolha o repositório e preencha `DATABASE_URL` (Session pooler do Supabase,
com a senha) e `ADMIN_TOKEN`. Para configurar à mão um Web Service já existente, use:

| Campo | Valor |
|---|---|
| Build Command | `npm run install:all && npm run build` |
| Start Command | `npm start` |
| Environment | `NODE_VERSION=22`, `DATABASE_URL`, `ADMIN_TOKEN` |

Erros comuns no log: `Cannot find module .../backend/dist/server.js` = Build Command ficou o padrão
(`npm install`); `DATABASE_URL não definida` = falta a variável em *Environment*. No plano gratuito o
disco é apagado a cada deploy, então os anexos em `backend/data/uploads` não são permanentes.

## O que é salvo no banco

| Página    | Formulário                         | Tabela(s)                                  |
|-----------|------------------------------------|--------------------------------------------|
| Contato   | Formulário de contato              | `contatos`                                 |
| Usinagem  | Especificações da Vedação + anexos | `solicitacoes_usinagem`, `anexos`          |
| Orçamento | Cotação multi-itens + anexos       | `cotacoes`, `cotacao_itens`, `anexos`      |
| /admin/calculo | Parâmetros do cálculo         | `config_calculo`                           |
| /admin/calculo | Aceitar/recusar/reabrir cotação | `cotacoes` (`status`), `cotacao_historico` |

Na página de Orçamento, ao enviar por e-mail ou WhatsApp, a cotação é gravada primeiro e recebe
um protocolo sequencial real (`CQ-2026-00001`, `CQ-2026-00002`, ...), que aparece no espelho
proforma, na mensagem enviada e no cartão de confirmação.

## Cálculo de custo e preço (usinagem CNC SKF SEAL JET)

Cada item da cotação é calculado no servidor (`backend/src/calculo/motor.ts`):

1. **Tubo de matéria-prima:** medidas da peça + sobremetal, arredondadas ao passo dos tubos em estoque;
   comprimento por peça = altura + sobremetal das faces + largura de corte.
2. **Material:** massa do tubo consumido × R$/kg × (1 + % de perda).
3. **Operação:** volume removido ÷ taxa de remoção do material × complexidade do perfil + manuseio,
   corrigido pela eficiência da máquina, × custo da hora-máquina (depreciação + operador + manutenção +
   ferramentas + energia). O setup é rateado pela quantidade.
4. **Preço:** (custo direto + custos indiretos) × (1 + margem) ÷ (1 − impostos) × fator de urgência,
   respeitando o valor mínimo por item.

Itens sem medidas ou fora da faixa da máquina ficam **sob análise técnica** (sem preço). Se o cliente
não sabe o material, a estimativa usa o material de referência.

- **Cliente** (página Orçamento): vê o preço estimado por item e o total, também no espelho proforma
  e nas mensagens de e-mail/WhatsApp.
- **Equipe** (`/admin/calculo`, exige `ADMIN_TOKEN`): edita os parâmetros, simula itens e vê o
  detalhamento completo de cada cotação recebida (custo, margem, tempo de máquina, consumo de tubo).

Os parâmetros iniciais são **valores de exemplo** (`backend/src/calculo/parametros.ts`): ajuste-os no
painel com os números reais da empresa. O resultado do cálculo é gravado em `cotacoes`
(`valor_estimado`, `custo_estimado`) e em `cotacao_itens` (custos, preços e o detalhamento em JSON).

## API

| Método | Rota                               | Descrição                                   |
|--------|------------------------------------|---------------------------------------------|
| GET    | `/api/health`                      | Health check (usado pelo Render)            |
| GET    | `/api/config`                      | Modo do servidor (`somenteAdmin`)           |
| POST   | `/api/contatos`                    | JSON do formulário de contato               |
| POST   | `/api/usinagem`                    | multipart: campo `data` (JSON) + `arquivos` |
| GET    | `/api/cotacoes/proximo-protocolo`  | Próximo protocolo disponível                |
| POST   | `/api/cotacoes`                    | multipart: campo `data` (JSON) + `arquivos` |
| POST   | `/api/calculo/estimativa`          | Preço estimado por item (sem custos internos) |
| POST   | `/api/calculo/simular`             | Detalhamento completo do cálculo (admin)    |
| GET/PUT/DELETE | `/api/calculo/parametros`  | Ler, salvar ou restaurar parâmetros (admin) |
| PATCH  | `/api/cotacoes/:id/status`         | Aceitar, recusar ou reabrir (`status`, `motivo`) (admin) |
| GET    | `/api/contatos`, `/api/usinagem`, `/api/cotacoes`, `/api/cotacoes/:protocolo`, `/api/anexos/:id` | Consulta (admin) |

As rotas de consulta exigem `ADMIN_TOKEN` definido no servidor e o cabeçalho
`Authorization: Bearer <ADMIN_TOKEN>` (sem o token elas ficam desabilitadas). Anexos aceitos:
PDF, DWG, DXF, STEP/STP, JPG e PNG, até 25MB cada e 10 por envio.

```bash
ADMIN_TOKEN=minha-senha npm start
curl -H "Authorization: Bearer minha-senha" http://localhost:3001/api/cotacoes
```

## CSS do Tailwind por rota

Nas páginas originais, cada HTML carregava o Tailwind via CDN com a própria configuração, e a
página de Orçamento usa uma configuração diferente das demais (por exemplo, `rounded-full` é
`0.75rem` nas páginas gerais e `9999px` no orçamento, além dos plugins `forms` e
`container-queries`). Para manter o layout idêntico, o projeto compila quatro CSS e aplica apenas
o da rota ativa (veja `frontend/src/styles/pageStyles.js`):

| Config | CSS | Usado em |
|---|---|---|
| `tailwind.main.config.js` | `main.css` | páginas gerais |
| `tailwind.orcamento.config.js` | `orcamento.css` | `/orcamento` |
| `tailwind.header.config.js` | `header.css` | cabeçalho dentro do `/orcamento` (mesmas classes das páginas gerais) |
| `tailwind.admin.config.js` | `admin.css` | `/admin/*` (config e paleta próprias) |
