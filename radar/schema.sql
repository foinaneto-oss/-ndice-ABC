-- Radar dos Diários Oficiais — rode uma vez no Supabase (SQL Editor).
-- Cada linha é um contrato, aditamento, dispensa ou inexigibilidade
-- encontrado pelo radar/coletar.py.

create table if not exists radar_contratos (
  id text primary key,              -- hash estável, evita duplicar na recoleta
  city text not null,
  published_on date not null,       -- data do diário oficial
  edition text,
  tipo text not null,               -- contrato | aditamento | apostilamento | dispensa | inexigibilidade
  empresa text not null,
  cnpj text,
  valor numeric,
  objeto text,
  alerta boolean not null default false,  -- dispensa/inexigibilidade ou valor >= R$ 1 milhão
  pdf_url text,                     -- link pro PDF já na página do extrato
  trecho text,                      -- texto original do diário, pra conferência
  created_at timestamptz not null default now()
);

create index if not exists radar_contratos_published_on on radar_contratos (published_on desc);
create index if not exists radar_contratos_city on radar_contratos (city);

-- Leitura pública (o site mostra a lista); escrita só com a service role key,
-- que fica no GitHub Secrets e nunca vai pro navegador.
alter table radar_contratos enable row level security;

drop policy if exists "radar leitura publica" on radar_contratos;
create policy "radar leitura publica" on radar_contratos
  for select using (true);
