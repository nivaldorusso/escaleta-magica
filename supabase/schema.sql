-- Tabela de músicas remotas do Escaleta Mágica
create table if not exists public.songs (
  id text primary key,
  title text not null,
  emoji text not null default '🎵',
  level text not null default 'Fácil',
  bpm integer not null default 110,
  tip text default '',
  notes jsonb not null,
  created_at timestamptz not null default now()
);

-- Habilita Row Level Security (RLS)
alter table public.songs enable row level security;

-- Permite que qualquer usuário do app leia as músicas
create policy "Permitir leitura pública de músicas"
  on public.songs
  for select
  to anon, authenticated
  using (true);
