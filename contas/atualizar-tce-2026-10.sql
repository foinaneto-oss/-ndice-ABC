-- Contas públicas das 7 cidades: consolidado do TCE-SP de janeiro a outubro de 2026.
-- Fonte: planilhas de receita e despesa 2026 do Portal da Transparência Municipal do TCE-SP
-- (arquivos atualizados entre 25 e 27/11/2026). Despesa = empenhada (empenhado + reforço − anulação),
-- igual ao painel do TCE. Colar no SQL Editor do Supabase e rodar.
update public_accounts
set receita = v.r, despesa = v.d, as_of = '2026-10-31', updated_at = now()
from (values
  ('São Bernardo do Campo', 5908076847.82, 6793577791.28),
  ('Santo André',           4263528275.59, 4439032151.20),
  ('São Caetano do Sul',    2292945737.91, 2461384935.92),
  ('Diadema',               1948141684.67, 2373024930.18),
  ('Mauá',                  1587741320.94, 1708298319.81),
  ('Ribeirão Pires',         530401227.94,  573062279.35),
  ('Rio Grande da Serra',    153026054.87,  156459580.75)
) as v(c, r, d)
where public_accounts.city = v.c
returning city, receita, despesa, as_of;
