# Plano: deixar o site mais rápido (banco de dados em Oregon)

Medido em 07/12/2026:
- O site (Vercel) já sai de São Paulo (`gru1`). A página e o código chegam em menos de 0,1 s.
- O banco (Supabase, projeto `fuxmqapiicqpqttcfpnu`) fica em **us-west-2, Oregon**. Cada consulta leva de 0,25 a 0,8 s, e a página espera essas consultas para mostrar os números.

Há dois caminhos, que podem ser feitos em sequência.

---

## Etapa 1 — Cache em São Paulo (recomendado primeiro)

Os dados públicos mudam pouco: contas do TCE (uma vez por mês), lista de pesquisas, índices, pesquisas futuras e radar (uma vez por dia). Em vez de cada visitante consultar Oregon, uma função da Vercel em São Paulo consulta o banco e guarda a resposta por alguns minutos. Os visitantes recebem a cópia guardada, com resposta em cerca de 0,05 a 0,1 s.

| O quê | Como |
|---|---|
| Nova rota `/api/publico?tipo=contas\|pesquisas\|indices\|futuras\|radar` | Função na Vercel fixada em `gru1`, com `Cache-Control: s-maxage=300, stale-while-revalidate=86400` |
| Páginas públicas | Passam a ler dessa rota em vez de chamar o Supabase direto |
| O que não muda | Responder pesquisa, pontos, login do admin e painel continuam indo direto ao banco. São ações pontuais, sem leitura repetida |

- **Ganho esperado:** a Início, Pesquisas e Contas Públicas passam de 0,8 a 1 s de espera para cerca de 0,1 s na maioria das visitas.
- **Risco:** baixo. Se a rota falhar, a página volta a ler do Supabase como hoje.
- **Efeito colateral:** uma pesquisa nova ou um resultado publicado aparece no site em até 5 minutos, não na hora. Dá para limpar o cache ao publicar pelo painel.
- **Custo:** nenhum extra. Esse tipo de cache está incluído no plano Pro da Vercel.
- **Tempo:** algumas horas, sem tirar o site do ar.

## Etapa 2 — Mudar o banco para São Paulo (`sa-east-1`)

O Supabase não muda a região de um projeto existente. É preciso criar um projeto novo em São Paulo e copiar tudo.

**O que precisa ser copiado** (levantado no código):
- **Tabelas:** surveys, responses, response_ips, subscribers, verification_codes, points_transactions, rewards, push_subscriptions, public_accounts, indices, upcoming_surveys, radar_contratos, mais a tabela usada pelo `check_rate_limit`.
- **Funções (RPC):** `check_rate_limit`, `get_quota_counts`, `get_published_survey_responses`, `redeem_reward`.
- **Regras de acesso (RLS)** de todas as tabelas.
- **Login do admin** (Supabase Auth). Só o seu usuário é usado para entrar no painel.
- **Não usa** Storage, Realtime nem Edge Functions, o que simplifica.

**Passo a passo**
1. Criar o projeto novo em **South America (São Paulo)**. Você cria e guarda a senha do banco. Eu não digito senhas.
2. Copiar a estrutura e os dados com `pg_dump` / `pg_restore`, usando a string de conexão que você cola no terminal.
3. Recriar o usuário admin no projeto novo. O mesmo e-mail precisa de senha nova, ou copia-se a tabela de auth junto.
4. Conferir lado a lado: contagem de linhas por tabela, funções e regras de acesso.
5. **Janela de troca** (cerca de 30 min, de madrugada):
   - Pausar as pesquisas em campo.
   - Copiar as respostas que entraram desde o passo 2.
   - Trocar na Vercel `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`.
   - Publicar de novo.
6. Testar responder uma pesquisa, receber os pontos, o login do admin e o envio de aviso.
7. Manter o projeto de Oregon parado por 2 semanas como reserva e só então apagá-lo.

**Detalhes**
- **Ganho esperado:** cada consulta cai de cerca de 0,25 s para cerca de 0,05 s. Isso também acelera responder pesquisas e o painel do admin, que o cache da etapa 1 não cobre.
- **Riscos:**
  - Perder uma resposta enviada durante a troca. Por isso as pesquisas ficam pausadas na janela.
  - Esquecer alguma regra de acesso. Isso se resolve com a conferência do passo 4.
- **Custo:** o plano grátis permite 2 projetos ativos, então dá para ter os dois durante a transição.
- **Atenção:** quem está inscrito para notificações continua inscrito. A tabela `push_subscriptions` vai junto.

---

## Recomendação

1. **Fazer a etapa 1 agora.** Resolve a maior parte da lentidão que o visitante sente, sem risco e sem tirar o site do ar.
2. **Medir por uma semana** (Speed Insights da Vercel).
3. **Fazer a etapa 2 só se** responder pesquisa ou usar o painel continuar lento, ou se o instituto quiser os dados no Brasil por causa da LGPD. O Supabase em São Paulo deixa os dados pessoais (e-mails e telefones dos inscritos) armazenados no país, o que é um bom argumento institucional.

## Achado no caminho (conferir)

A função de push (`api/send-push.js`) usa `VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY`, e o envio de respostas usa `IP_HASH_SALT`. Nenhuma das três aparece nas variáveis do projeto indice-abc-app na Vercel.
- Elas podem estar como variáveis compartilhadas do time. Se não estiverem, o envio de push falha.
- Sem `IP_HASH_SALT`, o site usa um valor padrão que está escrito no código. Vale criar um valor próprio.
