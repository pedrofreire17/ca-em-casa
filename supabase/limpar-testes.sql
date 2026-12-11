-- Cá em casa: apagar as "casas" criadas pelos testes automáticos.
-- Os testes juntam sempre a pessoa "Tia Rosa" e a opinião "Queria fotos das receitas".
-- A casa verdadeira da família não tem isto, por isso não é tocada.
-- Correr no Supabase: SQL Editor > New query > colar tudo > Run.

-- 1) Ver primeiro o que vai ser apagado (deve mostrar só casas de teste):
select codigo, atualizado,
       (select string_agg(p->>'nome', ', ') from jsonb_array_elements(dados->'pessoas') p) as pessoas
from public.casas
where dados::text like '%Tia Rosa%' and dados::text like '%Queria fotos das receitas%'
order by atualizado;

-- 2) Apagar essas casas de teste:
delete from public.casas
where dados::text like '%Tia Rosa%' and dados::text like '%Queria fotos das receitas%';

-- 3) Ver o que fica (deve ficar só a casa da família, ou nenhuma se ainda não a criaram):
select codigo, atualizado from public.casas order by atualizado;
