# CBS Projeto Final

Aplicacao de blog com painel administrativo, autenticacao do admin, upload de imagens no Cloudinary e banco MySQL via Prisma.

## Stack

- Next.js 16.2.6 com App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Prisma 7 com adapter MariaDB/MySQL
- MySQL
- Cloudinary para armazenamento/CDN de imagens

## Funcionalidades

- Listagem publica de posts publicados na home.
- Pagina publica individual por slug: `/blog/[slug]`.
- Painel administrativo em `/admin`.
- Primeiro acesso em `/admin/setup` para cadastrar o administrador.
- Login em `/admin/login`.
- Sessao de admin via cookie HTTP-only assinado.
- Senha salva com hash `scrypt`, nunca em texto puro.
- Criacao, edicao, publicacao/despublicacao e exclusao de posts.
- Upload de imagem destacada para o Cloudinary.
- Preview local da imagem antes de salvar.
- Headers basicos de seguranca configurados no Next.

## Requisitos

- Node.js compativel com as dependencias do projeto.
- NPM.
- Banco MySQL acessivel.
- Conta Cloudinary.

## Variaveis de ambiente

Crie um arquivo `.env` na raiz do projeto. Use `.env.example` como base.

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE"

AUTH_SECRET="uma-chave-longa-e-aleatoria"

CLOUDINARY_URL="cloudinary://your-api-key:your-api-secret@your-cloud-name"
CLOUDINARY_FOLDER="cbs-posts"
```

Tambem e possivel configurar Cloudinary com variaveis separadas:

```env
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
CLOUDINARY_FOLDER="cbs-posts"
```

Use `CLOUDINARY_URL` ou as tres variaveis separadas. Nao use valores mascarados com `**********`; o secret precisa ser o valor real.

### AUTH_SECRET

`AUTH_SECRET` assina o cookie de sessao do admin. Use um valor longo e aleatorio. Exemplo para gerar uma chave:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Instalacao

```bash
npm install
```

## Banco de dados

O schema fica em [prisma/schema.prisma](prisma/schema.prisma).

Modelos principais:

- `User`: administrador do sistema.
- `Post`: posts do blog.

Aplicar migrations em desenvolvimento:

```bash
npm run prisma:migrate
```

Gerar Prisma Client:

```bash
npm run prisma:generate
```

Abrir Prisma Studio:

```bash
npm run prisma:studio
```

Em deploy/producao, use:

```bash
npm run prisma:deploy
```

## Rodando localmente

Depois de configurar `.env` e aplicar as migrations:

```bash
npm run dev
```

Acesse:

```txt
http://localhost:3000
```

## Primeiro acesso ao admin

1. Inicie o projeto.
2. Acesse `/admin`.
3. Se nao houver administrador cadastrado, a aplicacao redireciona para `/admin/setup`.
4. Cadastre nome, email e senha.
5. Depois do cadastro, voce entra no painel.

Depois que um administrador existe, o setup deixa de aceitar novos cadastros e o fluxo passa a ser `/admin/login`.

## Upload de imagens

O upload e feito no servidor em [lib/cloudinary.ts](lib/cloudinary.ts). O arquivo e enviado para o Cloudinary e a aplicacao salva apenas a URL publica em `Post.imageUrl`.

Formatos aceitos:

- JPG/JPEG
- PNG
- WebP
- GIF

Limite atual:

- 5 MB por imagem.

As imagens ficam na pasta configurada por `CLOUDINARY_FOLDER`, por padrao `cbs-posts`.

## Scripts

```bash
npm run dev
```

Roda o servidor de desenvolvimento.

```bash
npm run build
```

Gera o build de producao.

```bash
npm run start
```

Roda a aplicacao ja buildada.

```bash
npm run lint
```

Executa ESLint.

```bash
npm run prisma:migrate
```

Cria e aplica migrations em desenvolvimento.

```bash
npm run prisma:deploy
```

Aplica migrations pendentes em producao.

```bash
npm run prisma:generate
```

Gera o Prisma Client.

```bash
npm run prisma:studio
```

Abre o Prisma Studio.

## Estrutura principal

```txt
app/
  page.tsx                    Home publica
  blog/[slug]/page.tsx         Pagina publica do post
  admin/page.tsx               Dashboard administrativo
  admin/login/page.tsx         Login do admin
  admin/setup/page.tsx         Cadastro inicial do admin
  admin/posts/                 Formularios e actions dos posts

lib/
  admin-auth.ts                Helpers de autenticacao/autorizacao
  admin-session.ts             Assinatura e validacao da sessao
  cloudinary.ts                Upload/exclusao de imagens
  password.ts                  Hash e verificacao de senha
  prisma.ts                    Prisma Client

prisma/
  schema.prisma                Schema do banco
  migrations/                  Historico de migrations

proxy.ts                       Protecao das rotas /admin
next.config.ts                 Imagens remotas e headers de seguranca
```

## Seguranca aplicada

- Admin protegido por sessao.
- Cookie HTTP-only, `sameSite=lax`, com assinatura HMAC.
- Senha com hash `scrypt`.
- Server Actions administrativas verificam sessao.
- Server Actions validam origem da requisicao.
- Validacao de tamanho dos campos de post.
- Validacao de tipo/tamanho de imagem.
- Headers de seguranca:
  - `Content-Security-Policy`
  - `Permissions-Policy`
  - `Referrer-Policy`
  - `X-Content-Type-Options`
  - `X-Frame-Options`
  - `Strict-Transport-Security` em producao

## Deploy

Checklist para deploy:

1. Configure as variaveis de ambiente no provedor.
2. Garanta que o banco MySQL esteja acessivel pela aplicacao.
3. Rode migrations:

```bash
npm run prisma:deploy
```

4. Gere o build:

```bash
npm run build
```

5. Inicie:

```bash
npm run start
```

Se usar Vercel ou outro provedor com build automatico, configure o comando de build como `npm run build` e rode `npm run prisma:deploy` no fluxo apropriado do seu deploy.

## Troubleshooting

### `/admin` redireciona para login ou setup

Isso e esperado. Se ainda nao existe admin, acesse `/admin/setup`. Se ja existe, use `/admin/login`.

### Formulario de login/cadastro fica desabilitado

Configure `AUTH_SECRET` no `.env` e reinicie o servidor.

### Erro `Invalid Signature` no Cloudinary

O secret do Cloudinary esta incorreto ou mascarado. Copie o valor real no painel do Cloudinary. Nao use `**********`.

### Imagem nao aparece com `next/image`

Confirme se `CLOUDINARY_URL` ou `CLOUDINARY_CLOUD_NAME` esta correto. O `next.config.ts` libera imagens de `res.cloudinary.com` para o cloud configurado.

### Campo novo do Prisma nao aparece no TypeScript

Rode:

```bash
npm run prisma:generate
```

### Banco fora de sincronia

Em desenvolvimento:

```bash
npm run prisma:migrate
```

Em producao:

```bash
npm run prisma:deploy
```

## Observacoes

- O arquivo `.env` nao deve ser commitado.
- O primeiro usuario admin e salvo na tabela `user`.
- A senha vai para `passwordHash`, ja criptografada com hash.
- O conteudo do post e renderizado como texto, nao como HTML bruto.
