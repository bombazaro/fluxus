# Servidor da conta (Supabase)

Projeto: `https://skccrxynthlvdeuaomch.supabase.co` (região São Paulo, plano gratuito).

## Aplicar o servidor (uma vez)

1. No painel do Supabase, abra **SQL Editor** › **New query**.
2. Cole o conteúdo de `schema.sql` e clique em **Run**. Deve aparecer "Success. No rows returned".
   Pode rodar de novo quando o arquivo mudar: ele é seguro para repetir.
3. Para conferir a segurança, abra outra query, cole `teste_isolamento.sql` e clique em **Run**.
   O resultado esperado é uma mensagem **`OK: todas as verificações passaram (nada foi gravado)`**.
   Ela aparece como erro de propósito, porque é assim que o teste desfaz tudo o que criou.
   Qualquer outra mensagem diz qual verificação falhou.

## Como funciona

- Tabela `registros`: uma linha para cada linha do app (conta, lançamento...), com o conteúdo em
  `dados` (JSON). Exclusões ficam como linhas com `excluido_em`.
- O app **não** lê nem grava a tabela direto. Usa só estas funções, que sempre filtram pelo
  usuário logado:
  - `enviar_registros(lote)`: grava até 500 linhas. A edição mais recente vence, e uma data no
    futuro é limitada à hora do servidor.
  - `buscar_registros(desde, desde_tabela, desde_uid, limite)`: o que chegou depois do marcador.
  - `excluir_meus_dados()`: apaga tudo o que a pessoa guardou na nuvem.
- Duas horas diferentes por linha: `atualizado_em` (quando a pessoa mexeu, decide quem vence) e
  `recebido_em` (quando o servidor recebeu, é o marcador de novidades).
- Ao buscar, o aparelho deve voltar alguns segundos antes do último marcador: duas gravações
  quase simultâneas podem terminar em ordem diferente da hora em que começaram. Como a mescla é
  idempotente, repetir linhas não causa problema.

## Chaves

- Só a **URL** e a **chave pública** (`sb_publishable_...`) entram no app. Ficam em `.env`
  (veja `.env.example`) e nas variáveis de ambiente do Netlify.
- A chave **secret / service_role** e a senha do banco nunca entram no repositório nem no app.

## IA no cadastro (função `ia`)

Ajuda a cadastrar gastos: sugere a categoria pelo nome e interpreta frases ("paguei 150 de mercado
ontem"). A IA nunca salva: só devolve um JSON que o app confere e usa para preencher o formulário.

1. **Chave da Groq (uma vez):** em console.groq.com/keys, crie uma chave (plano gratuito, sem
   cartão). Em Supabase › Edge Functions › Secrets, crie `GROQ_API_KEY` com ela. Opcionais:
   `GROQ_MODELO` (padrão em `provedor.ts`) e `IA_LIMITE_DIARIO` (padrão 50 usos por pessoa/dia).
   A chave nunca entra no app nem no repositório.
2. **SQL:** rode `schema.sql` de novo (cria `ia_uso` e `registrar_uso_ia`) e `teste_isolamento.sql`
   (deve terminar com `OK: ...`).
3. **Publicar a função:** Supabase › Edge Functions › Deploy a new function › nome `ia`; cole os
   três arquivos de `functions/ia/` (`index.ts`, `logica.ts`, `provedor.ts`) ou use a CLI:
   `supabase functions deploy ia --project-ref skccrxynthlvdeuaomch`. Deixe **Verify JWT** ligado:
   só quem está logado chama.

Como funciona: o app manda `{tarefa, texto, categorias, hoje}` com o login da pessoa; a função
confere o login, conta o uso (`registrar_uso_ia`, que filtra por `auth.uid()`, sem `service_role`),
pede ao provedor um JSON no formato do esquema e devolve só campos conhecidos e categorias da
lista. O texto digitado não é guardado. Trocar de provedor é mexer só em `provedor.ts`.

## Evitar que o projeto pause (plano gratuito)

O workflow `.github/workflows/manter-supabase-ativo.yml` chama a função `manter_ativo` uma vez por dia.

1. **SQL:** rode `schema.sql` no SQL Editor (cria `manter_ativo`, a única função liberada sem login; ela só devolve a hora).
2. **GitHub:** em Settings → Secrets and variables → Actions → **Variables**, crie `SUPABASE_URL` e
   `SUPABASE_KEY`, com os mesmos valores de `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_KEY`.
   A chave é a pública; nunca use a `service_role`.
3. **Teste:** em Actions → "Manter o Supabase ativo" → **Run workflow**. Deve ficar verde.

O GitHub desliga agendamentos de repositórios públicos após 60 dias sem commits (ele avisa por
e-mail; reative na aba Actions). O Supabase também pode mudar a regra de pausa.
