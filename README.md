# Empresa — Vedações & Gaxetas Industriais

Site institucional e portal de cotações da Empresa, migrado de páginas HTML estáticas para
**React (Vite)** com uma **API Express + SQLite** que armazena os formulários enviados.
O layout é o mesmo das páginas originais (guardadas em [`legacy/`](legacy/) como referência).

## Estrutura

```
frontend/   React 18 + React Router + Tailwind CSS 3 (Vite)
  src/pages/        Home, Sobre, Produtos, Usinagem, Orcamento, Contato
  src/components/   Header e as variações de rodapé
  src/styles/       CSS por página (ver "Por que dois CSS do Tailwind")
backend/    API Express + SQLite (módulo nativo node:sqlite)
  src/routes/       contatos, usinagem, cotacoes, anexos
  data/             banco app.db e anexos enviados (criado automaticamente, fora do git)
legacy/     HTML original
```

## Requisitos

- Node.js **22.13+** (o banco usa o módulo nativo `node:sqlite`, sem dependências para compilar)
- npm do próprio Linux/WSL (não use o npm do Windows dentro do WSL: pacotes como o esbuild/Vite falham)

## Como rodar

```bash
npm run install:all      # instala backend e frontend
npm run dev              # API em http://localhost:3001 + site em http://localhost:5180
```

O Vite encaminha `/api` para a API. Para produção:

```bash
npm run build            # gera frontend/dist
npm start                # a API serve o site e a API na porta 3001
```

Variáveis de ambiente do backend (opcionais): `PORT` (3001), `DATA_DIR` (backend/data),
`DB_PATH`, `UPLOAD_DIR`, `ADMIN_TOKEN`.

## O que é salvo no banco

| Página    | Formulário                         | Tabela(s)                                  |
|-----------|------------------------------------|--------------------------------------------|
| Contato   | Formulário de contato              | `contatos`                                 |
| Usinagem  | Especificações da Vedação + anexos | `solicitacoes_usinagem`, `anexos`          |
| Orçamento | Cotação multi-itens + anexos       | `cotacoes`, `cotacao_itens`, `anexos`      |

Na página de Orçamento, ao enviar por e-mail ou WhatsApp, a cotação é gravada primeiro e recebe
um protocolo sequencial real (`CQ-2026-00001`, `CQ-2026-00002`, ...), que aparece no espelho
proforma, na mensagem enviada e no cartão de confirmação.

## API

| Método | Rota                               | Descrição                                   |
|--------|------------------------------------|---------------------------------------------|
| POST   | `/api/contatos`                    | JSON do formulário de contato               |
| POST   | `/api/usinagem`                    | multipart: campo `data` (JSON) + `arquivos` |
| GET    | `/api/cotacoes/proximo-protocolo`  | Próximo protocolo disponível                |
| POST   | `/api/cotacoes`                    | multipart: campo `data` (JSON) + `arquivos` |
| GET    | `/api/contatos`, `/api/usinagem`, `/api/cotacoes`, `/api/cotacoes/:protocolo`, `/api/anexos/:id` | Consulta (admin) |

As rotas de consulta exigem `ADMIN_TOKEN` definido no servidor e o cabeçalho
`Authorization: Bearer <ADMIN_TOKEN>` (sem o token elas ficam desabilitadas). Anexos aceitos:
PDF, DWG, DXF, STEP/STP, JPG e PNG, até 25MB cada.

```bash
ADMIN_TOKEN=minha-senha npm start
curl -H "Authorization: Bearer minha-senha" http://localhost:3001/api/cotacoes
```

## Por que dois CSS do Tailwind

Nas páginas originais, cada HTML carregava o Tailwind via CDN com a própria configuração, e a
página de Orçamento usa uma configuração diferente das demais (por exemplo, `rounded-full` é
`0.75rem` nas páginas gerais e `9999px` no orçamento, além dos plugins `forms` e
`container-queries`). Para manter o layout idêntico, o projeto compila dois CSS
(`tailwind.main.config.js` e `tailwind.orcamento.config.js`) e aplica apenas o da rota ativa
(veja `frontend/src/styles/pageStyles.js`).
