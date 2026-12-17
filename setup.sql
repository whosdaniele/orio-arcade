-- Tabella della classifica di Orio Arcade+ (da eseguire una volta nel SQL Editor di Supabase)
create table if not exists classifica (
  id text primary key,
  alias text not null default 'Venditore' check (char_length(alias) <= 24),
  punti int not null default 0 check (punti between 0 and 1000),
  fatti int not null default 0 check (fatti between 0 and 100),
  t bigint
);
alter table classifica enable row level security;
create policy "lettura" on classifica for select using (true);
create policy "inserimento" on classifica for insert with check (true);
create policy "aggiornamento" on classifica for update using (true) with check (true);
