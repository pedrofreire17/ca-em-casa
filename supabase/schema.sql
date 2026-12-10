-- Cá em casa: dados partilhados da família.
-- Correr uma vez no Supabase: SQL Editor > New query > colar tudo > Run.
-- A tabela não é acessível diretamente; a app só usa as duas funções abaixo,
-- e cada casa só é encontrada por quem tem o código (longo e aleatório).

create table if not exists public.casas (
  codigo text primary key check (length(codigo) >= 16),
  dados jsonb not null default '{}'::jsonb,
  versao bigint not null default 1,
  atualizado timestamptz not null default now()
);
alter table public.casas enable row level security;
revoke all on public.casas from anon, authenticated;

create or replace function public.casa_obter(p_codigo text)
returns table (dados jsonb, versao bigint, atualizado timestamptz)
language sql stable security definer set search_path = public
as $$ select c.dados, c.versao, c.atualizado from public.casas c where c.codigo = p_codigo $$;

create or replace function public.casa_guardar(p_codigo text, p_dados jsonb, p_versao bigint)
returns table (ok boolean, versao bigint, dados jsonb)
language plpgsql security definer set search_path = public
as $$
#variable_conflict use_column
declare atual public.casas;
begin
  if length(p_codigo) < 16 then raise exception 'codigo invalido'; end if;
  if pg_column_size(p_dados) > 2000000 then raise exception 'dados grandes demais'; end if;
  select * into atual from public.casas c where c.codigo = p_codigo for update;
  if not found then
    if p_versao <> 0 then return query select false, 0::bigint, null::jsonb; return; end if;
    insert into public.casas (codigo, dados, versao) values (p_codigo, p_dados, 1);
    return query select true, 1::bigint, null::jsonb; return;
  end if;
  if atual.versao <> p_versao then
    return query select false, atual.versao, atual.dados; return;
  end if;
  update public.casas c set dados = p_dados, versao = atual.versao + 1, atualizado = now() where c.codigo = p_codigo;
  return query select true, atual.versao + 1, null::jsonb;
end $$;

revoke all on function public.casa_obter(text) from public;
revoke all on function public.casa_guardar(text, jsonb, bigint) from public;
grant execute on function public.casa_obter(text) to anon, authenticated;
grant execute on function public.casa_guardar(text, jsonb, bigint) to anon, authenticated;
