# Web Fazenda — frontend

Interface do Web Fazenda feita com Next.js (App Router), React, TypeScript,
Tailwind, shadcn/ui, axios e sonner. Ela consome a API NestJS que está em
`../backend`.

## Como rodar

Use Node.js 24 (a versão do CI, definida em `.nvmrc`).

Suba o backend na porta **3000** (veja o README de `../backend`). Depois
configure e suba o frontend na porta **3001**:

```sh
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

Abra <http://localhost:3001> e entre com um usuário cadastrado na API.

`.env.local` precisa de uma só variável:

```sh
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Verificações

```sh
npm run check
```

Roda, em ordem: ESLint sem avisos, typecheck, testes com cobertura e build de
produção. O CI (`.github/workflows/frontend-ci.yml`) roda os mesmos passos.

| Comando                 | O que faz                           |
| ----------------------- | ----------------------------------- |
| `npm run dev`           | Servidor de desenvolvimento (3001)  |
| `npm run lint`          | ESLint                              |
| `npm run typecheck`     | Tipos das rotas e TypeScript        |
| `npm test`              | Testes (Vitest + Testing Library)   |
| `npm run test:watch`    | Testes em modo interativo           |
| `npm run test:coverage` | Testes com cobertura em `coverage/` |
| `npm run build`         | Build de produção                   |

No Windows, rode os testes a partir de um caminho que comece com `C:\`
(maiúsculo). Se o terminal abrir em `c:\...` (o VS Code às vezes faz isso), o
Vitest carrega o próprio módulo duas vezes e todos os testes falham com
`Cannot read properties of undefined (reading 'config')` ou
`Vitest failed to find the current suite`.

## Estrutura de pastas

```text
app/                     telas: só juntam componentes e hooks
  login/page.tsx         tela de login (pública)
  (app)/layout.tsx       ProtectedRoute + AppLayout para todas as telas internas
  (app)/page.tsx         início com atalhos
  (app)/especies/        tela modelo de CRUD
components/
  ui/                    shadcn (gerado pelo CLI, não editar à mão)
  shared/                componentes genéricos: DataTable, FormModal, FilterBar...
  auth/                  LoginForm
  <entidade>/            o que é específico da entidade (colunas, filtros)
services/<entidade>/     <entidade>.service.ts: única camada que chama a API
data/
  paginacao.ts           normalizarPagina: converte as listas da API para um formato só
  formulario.ts          tipos de campo e validação dos formulários
  <entidade>/            tipos da tela e mapeadores API <-> tela
lib/api/
  client.ts              axios com baseURL, token e tratamento do 401
  erros.ts               traduzirErro: status da API -> mensagem para a tela
  token.ts               leitura e gravação do token no localStorage
hooks/                   useAuth, useListaPaginada, useMutacao, useModal, useDebounce...
contexts/                AuthContext (login global) e Providers
layouts/                 AppLayout (Navbar + Sidebar)
routes/
  menu.ts                itens do menu lateral
  ProtectedRoute.tsx     sem login, volta para /login
tests/                   testes do Vitest
```

### Regras de cada camada

- **components/** recebem dados e funções por props e **nunca** chamam a API.
- **services/** é o único lugar que importa `api` de `lib/api/client`.
- **data/** converte o formato da API (snake_case, números como texto) para o
  formato da tela, e o contrário.
- **app/** não tem chamada de API nem JSX grande: só usa hooks e componentes.

### Como funciona o login

1. `LoginForm` valida e-mail e senha e chama `entrar()` do `AuthContext`.
2. `POST /auth/login` devolve o `access_token`, que fica salvo no `localStorage`.
3. `GET /auth/me` busca o usuário. O `turma_id` vem do próprio token.
4. Todas as requisições levam `Authorization: Bearer <token>` (interceptor do axios).
5. Se a API responder 401, o token é apagado e o usuário volta para `/login`.
6. `pode("permissao")` libera menu e botões. O perfil `admin` pode tudo.

### Componentes genéricos

| Componente                                 | Para que serve                                                 |
| ------------------------------------------ | -------------------------------------------------------------- |
| `DataTable`                                | Tabela com busca, filtros, ações, paginação e estados de tela  |
| `FormModal`                                | Dialog de criar/editar montado a partir de uma lista de campos |
| `FilterBar`                                | Filtros de texto, número e select                              |
| `ConfirmDialog`                            | Confirmação antes de excluir ou desativar                      |
| `SearchInput`                              | Busca com debounce de 400 ms                                   |
| `StatusBadge`                              | Badge a partir de um mapa status -> texto/variante             |
| `Pagination`                               | Anterior/próxima, "Página X de Y" e 10/20/50 por página        |
| `LoadingState`, `EmptyState`, `ErrorState` | Carregando, lista vazia e erro                                 |

## Como criar a tela de uma nova entidade

Use Espécies como modelo. Os exemplos abaixo usam uma entidade fictícia
`talhoes`.

### 1. Leia o backend

Em `../backend/src/<modulo>`, veja:

- o **controller**: rotas, métodos e `@RequirePermissions(...)`;
- os **DTOs**: campos, obrigatórios e regras (`@Length`, `@Min`, `@Max`, `@IsEmail`...);
- o **service/repository**: formato da resposta da lista (`{ data, meta }`,
  `{ dados, total, page, limit }` ou `{ dados, total }`) e os erros lançados
  (404, 409...).

### 2. `data/talhoes/talhao.ts`

Copie `data/especies/especie.ts` e ajuste:

- `TalhaoApi`: o que a API envia;
- `Talhao`: o que a tela usa;
- `paraTalhao(api)`: API -> tela;
- `paraTalhaoPayload(valores)`: formulário -> corpo do POST/PATCH;
- `paraValoresTalhao(talhao)`: tela -> valores iniciais do formulário de edição;
- `camposTalhao`: lista de `Campo` com as **mesmas regras do DTO**
  (`obrigatorio`, `min`, `max`, `tipo: "email" | "uuid" | "numero" | "select"...`).

### 3. `services/talhoes/talhoes.service.ts`

Copie `services/especies/especies.service.ts`. Na listagem, sempre passe a
resposta por `normalizarPagina(resposta.data, params.page, params.limit)` e
converta os itens com o mapeador. Em criar e editar, devolva
`{ status, dados }`: o `useMutacao` usa o status para mostrar
"Criado com sucesso" (201) ou "Salvo" (200). Se a API tiver `DELETE`, crie
`excluir(id)` do mesmo jeito.

### 4. `components/talhoes/colunasTalhoes.tsx`

Defina as colunas da `DataTable` (`{ chave, titulo, render?, ordenavel? }`), os
filtros da `FilterBar` (os campos do `Query...Dto`) e, se houver status, o mapa
do `StatusBadge`.

### 5. `app/(app)/talhoes/page.tsx`

Copie `app/(app)/especies/page.tsx` e troque os imports. A página só junta:

- `useListaPaginada(talhoesService.listar)` para a tabela;
- `useModal` para o formulário e para a confirmação;
- `useMutacao` para salvar e excluir;
- `PageHeader`, `DataTable`, `FilterBar`, `FormModal` e `ConfirmDialog`;
- `pode("talhoes:criar")` etc. para mostrar ou esconder botões.

### 6. `routes/menu.ts`

Acrescente uma linha:

```ts
{ titulo: "Talhões", href: "/talhoes", icone: Map, permissao: "talhoes:listar", grupo: "Fazendas" },
```

O item só aparece para quem tem a permissão. Ele aparece também nos atalhos da
tela inicial.

### 7. Teste e confira

- Rode `npm run check`.
- Teste na tela: lista vazia, erro com a API desligada, criar com dados
  inválidos (a validação deve bloquear antes do envio), nome repetido (409) e
  usuário sem permissão (403).
