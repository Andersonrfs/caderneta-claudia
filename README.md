# caderneta-claudia

O app Next.js da Caderneta da Cláudia como fica no fim do deck "React com Next.js e IA"
(`docs/deck-react-next-com-ia.md`). É o projeto base da aula "Mobile com IA: PWA + APK", para quem
não terminou o módulo de Next. O `/dashboard` faz o papel do "painel" daquela aula.

Next 15 (App Router) com TypeScript, `@supabase/ssr` e nenhuma outra biblioteca: sem Tailwind, sem
lib de formulário e sem lib de gráfico.

## O que tem

| Ciclo do deck | No projeto |
| --- | --- |
| 1. Esqueleto, rotas, layout, componentes | `app/page.tsx`, `app/(app)/layout.tsx` (menu), `components/card.tsx`, `components/lancamento-card.tsx`, `loading.tsx`, `not-found.tsx` |
| 2. Server e Client Component | `app/(app)/lancamentos/page.tsx` busca no servidor; `components/filtro.tsx` (busca, tudo/entradas/saídas, total filtrado) é o único pedaço de cliente da lista |
| 3. Supabase, login, middleware, RLS | `lib/supabase-server.ts`, `lib/supabase-browser.ts`, `app/login/page.tsx`, `middleware.ts`, `supabase/migracao-auth.sql` |
| 4. Gravar, editar, excluir | `app/(app)/lancamentos/actions.ts` (Server Actions), `components/form-lancamento.tsx` (`useActionState`, `useFormStatus`), `/lancamentos/novo`, `/lancamentos/[id]/editar` com exclusão confirmada |
| 5. Dashboard | `/dashboard?mes=AAAA-MM` (sem `?mes`, o mês atual; o deck usa junho de 2025): entradas, saídas, resultado, saldo por conta, cinco categorias que mais gastaram e gráfico de saídas mês a mês feito com divs |

## Banco (Supabase)

No SQL Editor, rode nesta ordem:

1. `schema.sql` e `dados.sql` (na pasta `financas-api`)
2. `supabase/migracao-auth.sql` (aqui)

A migração:

- adiciona `user_id` (uuid do Supabase Auth) em `usuarios`, `contas`, `categorias` e `lancamentos`, como o deck pede;
- liga o RLS com as políticas de leitura e escrita por `auth.uid()`;
- faz o banco gerar o `lancamento_id`.

Quem se cadastra no app com um e-mail que já está em `dados.sql` é ligado aos dados dele na hora. São os mesmos e-mails do deck: `claudia@exemplo.com.br`, `paulo@exemplo.com.br` e `rafaela@exemplo.com.br`.

Também no painel do Supabase, em **Authentication**, desligue **Confirm email**
para criar a Cláudia e o Paulo de teste sem esperar e-mail.

O `usuario_id` inteiro do schema continua lá e se preenche sozinho a partir do `user_id`. Por isso a
`financas-api` segue funcionando, desde que use a chave service_role (o RLS bloqueia a anon).

## Rodar

```bash
cp .env.example .env.local   # URL e chave anon do seu projeto no Supabase
npm install
npm run dev                  # http://localhost:3000
```

Crie a conta `claudia@exemplo.com.br` no painel do Supabase (**Authentication > Users > Add user**, com
**Auto Confirm User**): o cadastro pelo app recusa o domínio `exemplo.com.br` ("Email address is invalid").
Entre em `/login` e abra `/dashboard` (mês atual) ou `/dashboard?mes=2025-05`.
Depois crie `paulo@exemplo.com.br` e confira que as listas são diferentes.

| Comando | O que faz |
| --- | --- |
| `npm test` | testes das contas do resumo (`lib/resumo.test.ts`, com `node:test`, sem banco) |
| `npm run typecheck` | TypeScript sem gerar arquivo |
| `npm run build` | build de produção |

## Onde o projeto sai do deck de Next, e por quê

1. **`/api/resumo/[mes]` e números buscados no navegador.** O deck pede "sem rotas de API" e monta
   os números do dashboard no servidor. Aqui o dashboard lê o mês no servidor, mas os cards vêm de
   `components/resumo-do-mes.tsx`, que busca `/api/resumo/AAAA-MM` no navegador.

   É o que a aula de mobile precisa: a tela do painel vem do cache do service worker, e os números
   passam pela regra `NetworkFirst` de `/api/`. Sem internet, a tela abre e só o bloco dos números
   fica vazio. Com os números montados no servidor, eles iriam para o cache junto com a página e
   apareceriam velhos como se fossem atuais.

   A rota lê o Supabase com a sessão de quem está logado (RLS), então cada um vê os próprios
   números. A `financas-api` atende um usuário só e não serve para isso.
2. **Saldo por conta no dashboard.** Não está no prompt do deck de Next, mas o painel da aula de
   mobile mostra "entradas, saídas e saldo por conta".
3. **Fim do mês certo.** O código de referência do deck filtra até o dia `-30`. Aqui `lib/resumo.ts`
   calcula o último dia de cada mês (31 de maio, 28 de fevereiro).
4. **Categoria confere com o tipo.** A Server Action recusa, por exemplo, uma saída na categoria
   Salário.

## Aula de mobile (PWA)

O que o deck de mobile chama de `/painel` aqui é o `/dashboard`. No `public/manifest.json` da aula:

```json
"start_url": "/dashboard"
```

O `next.config.js` já existe em formato CommonJS e vazio, pronto para receber o `withPWA` da aula.
O `.gitignore` já ignora o `sw.js` e os `workbox-*.js` que o build gera em `public`.

No `runtimeCaching`, use `NetworkOnly` para `/api/` e acrescente uma regra para as páginas
(`request.mode === "navigate"`, `NetworkFirst`). O gabarito está no roteiro
(`docs/roteiro-mobile-com-ia.md`). O `NetworkFirst` do deck guarda cópia dos números, e sem a
regra de páginas o app instalado não abre sem internet. O botão Sair apaga esse cache.

## Publicar na Vercel

Importe o repositório e cadastre `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` em
**Settings > Environment Variables**. Sem elas, o build passa, mas o login no ar responde
"Invalid API key". O deck usa esse sintoma no ciclo 5.
