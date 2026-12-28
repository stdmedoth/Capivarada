-- Capivarada: cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar de novo sem perder dados.
create table if not exists public.itens (
  dono    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  tipo    text        not null check (tipo in ('decks', 'cards', 'logs', 'courses', 'lessons', 'medals', 'cfg')),
  id      text        not null check (length(id) <= 200),
  dados   text        check (length(dados) <= 400000),
  quando  bigint      not null,               -- hora da mudança no aparelho
  apagado boolean     not null default false,
  mudou   timestamptz not null default clock_timestamp(), -- hora em que chegou aqui
  primary key (dono, tipo, id)
);
alter table public.itens drop constraint if exists itens_tipo_check;
alter table public.itens add constraint itens_tipo_check check (tipo in ('decks', 'cards', 'logs', 'courses', 'lessons', 'medals', 'cfg', 'dias', 'partidas'));
create index if not exists itens_mudou on public.itens (dono, mudou);

create or replace function public.marcar_mudanca() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.mudou := clock_timestamp();
  return new;
end $$;
drop trigger if exists marcar on public.itens;
create trigger marcar before insert or update on public.itens for each row execute function public.marcar_mudanca();

-- Cada pessoa só enxerga e altera o que é dela.
alter table public.itens enable row level security;
drop policy if exists "so o dono" on public.itens;
create policy "so o dono" on public.itens for all to authenticated
  using ((select auth.uid()) = dono) with check ((select auth.uid()) = dono);
revoke all on public.itens from anon;
grant select, insert, update, delete on public.itens to authenticated;

-- Excluir a própria conta: a Play Store exige esse caminho dentro do app.
create or replace function public.apagar_conta() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.apagar_conta() from public, anon;
grant execute on function public.apagar_conta() to authenticated;


-- ---------------------------------------------------------------------------------------------
-- Social: perfis, pontos, amigos e incentivos.
-- As tabelas ficam fechadas para todo mundo. O app só passa pelas funções abaixo, que conferem
-- quem pede e devolvem apenas o que o dono do perfil liberou.
create table if not exists public.perfis (
  id         uuid        primary key references auth.users (id) on delete cascade,
  apelido    text        not null unique check (apelido ~ '^[a-z0-9_]{3,20}$'),
  avatar     smallint    not null default 0 check (avatar between 0 and 50),
  quem       text        not null default 'amigos' check (quem in ('todos', 'amigos')), -- quem abre o perfil
  no_ranking boolean     not null default false,  -- aparece no ranking aberto
  vitrine    jsonb       not null default '{}' check (length(vitrine::text) <= 8000),    -- só o que a pessoa liberou
  suspenso   boolean     not null default false,  -- para você, dono do app, tirar alguém do ar pelo painel
  criado     timestamptz not null default now()
);
create table if not exists public.pontos (
  dono uuid     not null references public.perfis (id) on delete cascade,
  dia  date     not null,
  area text     not null check (length(area) <= 20),
  xp   integer  not null check (xp between 0 and 5000),
  primary key (dono, dia, area)
);
create index if not exists pontos_dia on public.pontos (dia);
create table if not exists public.amizades (
  de     uuid        not null references public.perfis (id) on delete cascade,
  para   uuid        not null references public.perfis (id) on delete cascade,
  aceita boolean     not null default false,
  quando timestamptz not null default now(),
  primary key (de, para), check (de <> para)
);
create unique index if not exists amizades_par on public.amizades (least(de, para), greatest(de, para));
create table if not exists public.incentivos (
  de     uuid        not null references public.perfis (id) on delete cascade,
  para   uuid        not null references public.perfis (id) on delete cascade,
  dia    date        not null default current_date,
  qual   smallint    not null check (qual between 0 and 9),
  visto  boolean     not null default false,
  primary key (de, para, dia)
);
create table if not exists public.bloqueios (
  de   uuid not null references public.perfis (id) on delete cascade,
  para uuid not null references public.perfis (id) on delete cascade,
  primary key (de, para)
);
create table if not exists public.denuncias (
  de      uuid        not null references public.perfis (id) on delete cascade,
  para    uuid        not null references public.perfis (id) on delete cascade,
  motivo  text        not null check (motivo in ('apelido', 'pontos', 'outro')),
  apelido text        not null,
  quando  timestamptz not null default now(),
  primary key (de, para)
);
do $$ declare t text; begin
  foreach t in array array['perfis', 'pontos', 'amizades', 'incentivos', 'bloqueios', 'denuncias'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- Ajudantes internos, fora do alcance do app.
create schema if not exists interno;
revoke all on schema interno from public;
create or replace function interno.hoje() returns date language sql stable set search_path = '' as
  $$ select ((now() at time zone 'America/Sao_Paulo') - interval '4 hours')::date $$;
create or replace function interno.amigos(a uuid, b uuid) returns boolean language sql stable set search_path = '' as
  $$ select exists (select 1 from public.amizades where aceita and ((de = a and para = b) or (de = b and para = a))) $$;
create or replace function interno.bloqueado(a uuid, b uuid) returns boolean language sql stable set search_path = '' as
  $$ select exists (select 1 from public.bloqueios where (de = a and para = b) or (de = b and para = a)) $$;
-- Acha alguém pelo apelido. Quem bloqueou, foi bloqueado ou está suspenso não existe.
create or replace function interno.achar(alvo text) returns uuid language sql stable set search_path = '' as
  $$ select id from public.perfis p where p.apelido = lower(alvo) and (p.id = auth.uid() or (not p.suspenso and not interno.bloqueado(p.id, auth.uid()))) $$;

create or replace function public.salvar_perfil(novo_apelido text, novo_avatar int, novo_quem text, ranking boolean, nova_vitrine jsonb) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return 'entrar'; end if;
  if lower(novo_apelido) !~ '^[a-z0-9_]{3,20}$' or lower(novo_apelido) in ('admin', 'capivarada', 'capi', 'suporte', 'oficial') then return 'invalido'; end if;
  insert into public.perfis (id, apelido, avatar, quem, no_ranking, vitrine)
  values (auth.uid(), lower(novo_apelido), novo_avatar, novo_quem, ranking, coalesce(nova_vitrine, '{}'))
  on conflict (id) do update set apelido = excluded.apelido, avatar = excluded.avatar, quem = excluded.quem, no_ranking = excluded.no_ranking, vitrine = excluded.vitrine;
  return 'ok';
exception when unique_violation then return 'ocupado';
end $$;

create or replace function public.enviar_pontos(linhas jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.pontos (dono, dia, area, xp)
  select auth.uid(), l.dia, l.area, greatest(0, least(5000, l.xp))
  from jsonb_to_recordset(linhas) as l (dia date, area text, xp int)
  where l.dia <= interno.hoje() + 1 and l.dia > date '2020-01-01' and exists (select 1 from public.perfis where id = auth.uid())
  on conflict (dono, dia, area) do update set xp = excluded.xp;
$$;

-- periodo: semana, mes ou tudo. qual_area vazia soma todas. No máximo 5000 pontos contam por dia.
drop function if exists public.ranking(text, text, boolean);
create or replace function public.ranking(periodo text, qual_area text, so_amigos boolean)
returns table (posicao bigint, apelido text, avatar smallint, boneco text, xp bigint, eu boolean)
language sql stable security definer set search_path = '' as $$
  with ini as (select case periodo when 'semana' then date_trunc('week', interno.hoje())::date when 'mes' then date_trunc('month', interno.hoje())::date else date '2020-01-01' end as d),
  d as (select dono, dia, least(sum(p.xp), 5000) as x from public.pontos p, ini where p.dia >= ini.d and p.dia <= interno.hoje() + 1 and (qual_area = '' or p.area = qual_area) group by dono, dia),
  s as (select dono, sum(x)::bigint as total from d group by dono having sum(x) > 0),
  r as (select rank() over (order by s.total desc) as pos, p.apelido, p.avatar, to_jsonb(p) ->> 'boneco' as boneco, s.total, p.id = auth.uid() as eu
        from s join public.perfis p on p.id = s.dono
        where auth.uid() is not null and (p.id = auth.uid() or (not p.suspenso and not interno.bloqueado(p.id, auth.uid())
          and (interno.amigos(p.id, auth.uid()) or (p.no_ranking and not so_amigos)))))
  select pos, r.apelido, r.avatar, r.boneco, total, r.eu from r where pos <= 50 or r.eu order by pos, r.apelido limit 100;
$$;

create or replace function public.ver_perfil(alvo text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare a uuid := interno.achar(alvo); p public.perfis; laco text; aberto boolean; pontua boolean;
begin
  if auth.uid() is null or a is null then return null; end if;
  select * into p from public.perfis where id = a;
  laco := case when a = auth.uid() then 'eu' when interno.amigos(a, auth.uid()) then 'amigo'
    when exists (select 1 from public.amizades where de = auth.uid() and para = a) then 'enviado'
    when exists (select 1 from public.amizades where de = a and para = auth.uid()) then 'recebido' else 'nenhum' end;
  aberto := laco in ('eu', 'amigo') or p.quem = 'todos';
  pontua := laco in ('eu', 'amigo') or p.no_ranking;
  return jsonb_build_object('apelido', p.apelido, 'avatar', p.avatar, 'boneco', to_jsonb(p) ->> 'boneco', 'laco', laco, 'aberto', aberto,
    'missoes', case when aberto and to_jsonb(p) ->> 'mis_dia' = interno.hoje()::text then to_jsonb(p) -> 'mis' end,
    'vitrine', case when aberto then p.vitrine end,
    'xp', case when pontua then (select coalesce(sum(xp), 0) from public.pontos where dono = a) end,
    'semana', case when pontua then (select coalesce(sum(xp), 0) from public.pontos where dono = a and dia >= date_trunc('week', interno.hoje())::date) end);
end $$;

create or replace function public.pedir_amizade(alvo text) returns text
language plpgsql security definer set search_path = '' as $$
declare a uuid := interno.achar(alvo);
begin
  if not exists (select 1 from public.perfis where id = auth.uid()) then return 'entrar'; end if;
  if a is null or a = auth.uid() then return 'nao_achei'; end if;
  update public.amizades set aceita = true where de = a and para = auth.uid();
  if found then return 'amigo'; end if;
  if (select count(*) from public.amizades where de = auth.uid() and not aceita) >= 50 then return 'muitos'; end if;
  insert into public.amizades (de, para) values (auth.uid(), a) on conflict do nothing;
  return 'enviado';
end $$;

-- Recusar um pedido, cancelar o próprio ou desfazer a amizade.
create or replace function public.desfazer_amizade(alvo text) returns void
language sql security definer set search_path = '' as $$
  delete from public.amizades where (de = auth.uid() and para = interno.achar(alvo)) or (para = auth.uid() and de = interno.achar(alvo));
$$;

create or replace function public.incentivar(alvo text, qual int) returns text
language plpgsql security definer set search_path = '' as $$
declare a uuid := interno.achar(alvo);
begin
  if a is null or not interno.amigos(a, auth.uid()) then return 'nao_amigo'; end if;
  insert into public.incentivos (de, para, dia, qual) values (auth.uid(), a, interno.hoje(), qual) on conflict do nothing;
  return case when found then 'ok' else 'ja' end;
end $$;

create or replace function public.bloquear(alvo text) returns void
language plpgsql security definer set search_path = '' as $$
declare a uuid := interno.achar(alvo);
begin
  if a is null or a = auth.uid() or not exists (select 1 from public.perfis where id = auth.uid()) then return; end if;
  delete from public.amizades where (de = auth.uid() and para = a) or (de = a and para = auth.uid());
  delete from public.incentivos where (de = auth.uid() and para = a) or (de = a and para = auth.uid());
  insert into public.bloqueios values (auth.uid(), a) on conflict do nothing;
end $$;
create or replace function public.desbloquear(alvo text) returns void
language sql security definer set search_path = '' as $$
  delete from public.bloqueios where de = auth.uid() and para = (select id from public.perfis where apelido = lower(alvo));
$$;
create or replace function public.denunciar(alvo text, por text) returns void
language sql security definer set search_path = '' as $$
  insert into public.denuncias (de, para, motivo, apelido) select auth.uid(), p.id, por, p.apelido from public.perfis p
  where p.id = interno.achar(alvo) and p.id <> auth.uid() and exists (select 1 from public.perfis where id = auth.uid()) on conflict do nothing;
$$;

-- Amigos, pedidos, bloqueados e incentivos ainda não vistos. Ler marca os incentivos como vistos.
create or replace function public.minha_rede() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb; eu uuid := auth.uid();
begin
  select jsonb_build_object(
    'perfil', (select jsonb_build_object('apelido', apelido, 'avatar', avatar, 'quem', quem, 'ranking', no_ranking) from public.perfis where id = eu),
    'amigos', coalesce((select jsonb_agg(jsonb_build_object('apelido', p.apelido, 'avatar', p.avatar, 'boneco', to_jsonb(p) ->> 'boneco',
        'missoes', case when to_jsonb(p) ->> 'mis_dia' = interno.hoje()::text then to_jsonb(p) -> 'mis' end,
        'semana', (select coalesce(sum(xp), 0) from public.pontos where dono = p.id and dia >= date_trunc('week', interno.hoje())::date),
        'hoje', exists (select 1 from public.pontos where dono = p.id and dia = interno.hoje() and xp > 0),
        'dado', exists (select 1 from public.incentivos where de = eu and para = p.id and dia = interno.hoje())) order by p.apelido)
      from public.amizades a join public.perfis p on p.id = case when a.de = eu then a.para else a.de end where a.aceita and eu in (a.de, a.para) and not p.suspenso), '[]'),
    'pedidos', coalesce((select jsonb_agg(jsonb_build_object('apelido', p.apelido, 'avatar', p.avatar, 'boneco', to_jsonb(p) ->> 'boneco') order by a.quando) from public.amizades a join public.perfis p on p.id = a.de where a.para = eu and not a.aceita and not p.suspenso), '[]'),
    'enviados', coalesce((select jsonb_agg(p.apelido order by p.apelido) from public.amizades a join public.perfis p on p.id = a.para where a.de = eu and not a.aceita), '[]'),
    'bloqueados', coalesce((select jsonb_agg(p.apelido order by p.apelido) from public.bloqueios b join public.perfis p on p.id = b.para where b.de = eu), '[]'),
    'incentivos', coalesce((select jsonb_agg(jsonb_build_object('de', p.apelido, 'qual', i.qual) order by i.dia desc) from public.incentivos i join public.perfis p on p.id = i.de where i.para = eu and not i.visto), '[]')
  ) into r;
  update public.incentivos set visto = true where para = eu and not visto;
  return r;
end $$;

-- ---------------------------------------------------------------------------------------------
-- Mural: conquistas e lições compartilhadas. Ninguém escreve texto: tudo é escolhido de listas do app,
-- então não há o que moderar. "ref" só aceita códigos, como m30 ou calc1:0:1.
create table if not exists public.publicacoes (
  id     bigint      generated always as identity primary key,
  dono   uuid        not null references public.perfis (id) on delete cascade,
  para   uuid        references public.perfis (id) on delete cascade, -- vazio = mural; preenchido = enviada só a um amigo
  tipo   text        not null check (tipo in ('conquista', 'licao', 'curso', 'nivel')),
  ref    text        not null check (ref ~ '^[a-z0-9:_]{1,60}$'),
  frase  smallint    not null default 0 check (frase between 0 and 19),
  quando timestamptz not null default now()
);
alter table public.publicacoes drop constraint if exists publicacoes_tipo_check;
alter table public.publicacoes add constraint publicacoes_tipo_check check (tipo in ('conquista', 'licao', 'curso', 'nivel', 'missoes', 'duelo'));
create index if not exists publicacoes_ordem on public.publicacoes (id desc) where para is null;
create index if not exists publicacoes_dono on public.publicacoes (dono, quando);
create index if not exists publicacoes_para on public.publicacoes (para) where para is not null;
create unique index if not exists publicacoes_uma on public.publicacoes (dono, tipo, ref) where tipo <> 'licao';
create table if not exists public.reacoes (
  post bigint   not null references public.publicacoes (id) on delete cascade,
  dono uuid     not null references public.perfis (id) on delete cascade,
  qual smallint not null check (qual between 0 and 9),
  primary key (post, dono)
);
alter table public.publicacoes enable row level security;
alter table public.reacoes enable row level security;
revoke all on public.publicacoes, public.reacoes from anon, authenticated;

-- Quem vê uma publicação: a própria pessoa, quem a recebeu, os amigos e, se o perfil é aberto, todo mundo.
create or replace function interno.ve_post(p public.publicacoes) returns boolean language sql stable set search_path = '' as $$
  select p.dono = auth.uid() or (exists (select 1 from public.perfis f where f.id = p.dono and not f.suspenso) and not interno.bloqueado(p.dono, auth.uid())
    and case when p.para is not null then p.para = auth.uid()
        else interno.amigos(p.dono, auth.uid()) or exists (select 1 from public.perfis f where f.id = p.dono and f.quem = 'todos') end) $$;

create or replace function public.publicar(qual_tipo text, qual_ref text, qual_frase int, alvo text) returns text
language plpgsql security definer set search_path = '' as $$
declare a uuid;
begin
  if not exists (select 1 from public.perfis where id = auth.uid()) then return 'entrar'; end if;
  if coalesce(alvo, '') <> '' then
    a := interno.achar(alvo);
    if qual_tipo <> 'licao' or a is null or not interno.amigos(a, auth.uid()) then return 'nao_amigo'; end if;
  end if;
  if (select count(*) from public.publicacoes where dono = auth.uid() and quando > now() - interval '1 day') >= 20 then return 'muitas'; end if;
  if qual_tipo = 'licao' and exists (select 1 from public.publicacoes where dono = auth.uid() and tipo = 'licao' and ref = qual_ref and para is not distinct from a and quando > now() - interval '7 days') then return 'ja'; end if;
  delete from public.publicacoes where dono = auth.uid() and quando < now() - interval '120 days';
  insert into public.publicacoes (dono, para, tipo, ref, frase) values (auth.uid(), a, qual_tipo, qual_ref, qual_frase) on conflict do nothing;
  return case when found then 'ok' else 'ja' end;
end $$;

-- As mais recentes primeiro. antes: id da última que já apareceu, para carregar mais. de: só as de um apelido.
create or replace function public.mural(antes bigint, so_amigos boolean, de text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.id desc), '[]') from (
    select p.id, f.apelido, f.avatar, to_jsonb(f) ->> 'boneco' as boneco, p.tipo, p.ref, p.frase, p.quando, p.dono = auth.uid() as eu, p.para is not null as direta,
      (select apelido from public.perfis where id = p.para and p.dono = auth.uid()) as alvo,
      (select qual from public.reacoes r where r.post = p.id and r.dono = auth.uid()) as minha,
      coalesce((select jsonb_object_agg(k.qual, k.n) from (select qual, count(*) as n from public.reacoes where post = p.id group by qual) k), '{}') as reacoes
    from public.publicacoes p join public.perfis f on f.id = p.dono
    where exists (select 1 from public.perfis where id = auth.uid()) and (coalesce(antes, 0) = 0 or p.id < antes)
      and (coalesce(de, '') = '' or (f.apelido = lower(de) and p.para is null))
      and (not so_amigos or p.dono = auth.uid() or interno.amigos(p.dono, auth.uid())) and interno.ve_post(p)
    order by p.id desc limit 30) x;
$$;

-- Uma reação por pessoa em cada publicação. qual = -1 retira.
create or replace function public.reagir(alvo bigint, qual_reacao int) returns text
language plpgsql security definer set search_path = '' as $$
declare p public.publicacoes;
begin
  select * into p from public.publicacoes where id = alvo;
  if p.id is null or not interno.ve_post(p) or not exists (select 1 from public.perfis where id = auth.uid()) then return 'nao_achei'; end if;
  if qual_reacao < 0 then delete from public.reacoes where post = alvo and dono = auth.uid();
  else insert into public.reacoes (post, dono, qual) values (alvo, auth.uid(), qual_reacao) on conflict (post, dono) do update set qual = excluded.qual; end if;
  return 'ok';
end $$;

create or replace function public.apagar_publicacao(alvo bigint) returns void
language sql security definer set search_path = '' as $$ delete from public.publicacoes where id = alvo and (dono = auth.uid() or para = auth.uid()); $$;

-- ---------------------------------------------------------------------------------------------
-- Desafios: problema do dia (d.), corrida da semana (c.) e duelos.
-- A chave termina com um código das perguntas: quem está em outra versão do app, com outra pergunta, não entra na mesma disputa.
create table if not exists public.desafios (
  chave   text        not null check (chave ~ '^[dc][.][a-z0-9]{2,12}[.][a-z0-9]{4,12}$'),
  dia     date        not null, -- na corrida, a segunda-feira da semana
  dono    uuid        not null references public.perfis (id) on delete cascade,
  acertos smallint    not null check (acertos >= 0),
  total   smallint    not null check (total between 1 and 20 and acertos <= total),
  ms      integer     not null check (ms between 500 and 86400000),
  quando  timestamptz not null default now(),
  primary key (chave, dia, dono)
);
create index if not exists desafios_dono on public.desafios (dono);
create table if not exists public.duelos (
  id      uuid        primary key default gen_random_uuid(),
  tema    text        not null check (tema ~ '^[a-z0-9]{2,12}([+][a-z0-9]{2,12}){0,4}$'),
  versao  text        not null check (versao ~ '^[a-z0-9]{4,12}$'),
  semente integer     not null,
  a       uuid        not null references public.perfis (id) on delete cascade,
  b       uuid        references public.perfis (id) on delete cascade, -- vazio: esperando qualquer rival
  a_ac smallint, a_ms integer, b_ac smallint, b_ms integer,
  aberto  boolean     not null, -- criado para qualquer rival
  criado  timestamptz not null default now(),
  check (a <> b)
);
create index if not exists duelos_a on public.duelos (a, criado);
create index if not exists duelos_b on public.duelos (b, criado);
drop index if exists public.duelos_livres;
alter table public.desafios enable row level security;
alter table public.duelos enable row level security;
revoke all on public.desafios, public.duelos from anon, authenticated;

-- Vale só a primeira tentativa. O tempo vem do aparelho: o banco recusa o impossível, mas não prova que é verdade.
create or replace function public.desafio_enviar(qual text, qual_dia date, ac int, de int, tempo int) returns text
language plpgsql security definer set search_path = '' as $$
declare d date := qual_dia;
begin
  if not exists (select 1 from public.perfis where id = auth.uid()) then return 'entrar'; end if;
  -- A corrida vale a semana inteira; o problema do dia, só o dia (com folga de fuso).
  if qual like 'c.%' then
    d := date_trunc('week', d)::date;
    if d is null or d not in (date_trunc('week', interno.hoje() - 1)::date, date_trunc('week', interno.hoje() + 1)::date) then return 'fechado'; end if;
  elsif d is null or d not between interno.hoje() - 1 and interno.hoje() + 1 then return 'fechado'; end if;
  if tempo < de * 500 then return 'invalido'; end if;
  delete from public.desafios where dono = auth.uid() and dia < interno.hoje() - 120;
  insert into public.desafios (chave, dia, dono, acertos, total, ms) values (qual, d, auth.uid(), ac, de, tempo) on conflict do nothing;
  return case when found then 'ok' else 'ja' end;
end $$;

-- Cada erro soma 20 segundos na corrida. No problema do dia só aparece quem acertou.
create or replace function interno.desafio_lista(qual text, d date) returns table (dono uuid, apelido text, avatar smallint, acertos smallint, total smallint, ms int, quando timestamptz, pos bigint, primeiro boolean)
language sql stable set search_path = '' as $$
  select x.dono, p.apelido, p.avatar, x.acertos, x.total, x.ms, x.quando,
    rank() over (order by x.ms + 20000 * (x.total - x.acertos)), x.quando = min(x.quando) over ()
  from public.desafios x join public.perfis p on p.id = x.dono
  where x.chave = qual and x.dia = d and (qual like 'c.%' or x.acertos = x.total)
    and (p.id = auth.uid() or (not p.suspenso and not interno.bloqueado(p.id, auth.uid()) and (p.no_ranking or interno.amigos(p.id, auth.uid())))) $$;
create or replace function public.desafio_ranking(qual text, qual_dia date) returns jsonb
language sql stable security definer set search_path = '' as $$
  with d as (select case when qual like 'c.%' then date_trunc('week', qual_dia)::date else qual_dia end as d),
  l as (select x.* from d, interno.desafio_lista(qual, d.d) x where auth.uid() is not null)
  select jsonb_build_object(
    'feitos', (select count(*) from public.desafios x, d where x.chave = qual and x.dia = d.d and auth.uid() is not null and (qual like 'c.%' or x.acertos = x.total)),
    'lista', coalesce((select jsonb_agg(jsonb_build_object('pos', pos, 'apelido', apelido, 'avatar', avatar, 'boneco', (select to_jsonb(f) ->> 'boneco' from public.perfis f where f.id = l.dono), 'ac', acertos, 'de', total, 'ms', ms, 'eu', dono = auth.uid(), 'primeiro', primeiro) order by pos, quando) from l where pos <= 30 or dono = auth.uid()), '[]')) $$;
-- Resumo de vários de uma vez, para a lista de problemas do dia.
create or replace function public.desafio_resumo(quais text[], qual_dia date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(q, r), '{}') from (
    select q, (select jsonb_build_object('n', count(*), 'primeiro', max(apelido) filter (where primeiro), 'melhor', min(ms)) from interno.desafio_lista(q, case when q like 'c.%' then date_trunc('week', qual_dia)::date else qual_dia end)) as r
    from unnest(quais[1:60]) as q where auth.uid() is not null) z $$;

-- Tipos de duelo:
--   ao vivo (vivo): os dois jogam ao mesmo tempo. Quem espera na sala dá sinal de vida a cada poucos segundos; sem sinal, a sala some.
--   em aberto: quem criou já jogou, e qualquer um responde depois.
--   com amigo: cada um joga quando puder.
-- Todo duelo tem prazo. Passou do prazo, está encerrado, sem ninguém precisar fazer nada.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'duelos' and column_name = 'prazo') then
    alter table public.duelos add column total smallint not null default 7 check (total between 5 and 15), add column vivo boolean not null default false,
      add column prazo timestamptz not null default now() + interval '3 days', add column inicio timestamptz, add column encerrado boolean not null default false,
      add column a_vista timestamptz, add column b_vista timestamptz,
      add column a_c smallint not null default 0, add column a_e smallint not null default 0, add column b_c smallint not null default 0, add column b_e smallint not null default 0;
    update public.duelos set prazo = criado + interval '3 days';
    alter table public.duelos drop constraint if exists duelos_tema_check, add constraint duelos_tema_check check (tema ~ '^[a-z0-9]{2,12}([+][a-z0-9]{2,12}){0,4}$'); -- um a cinco cursos, como calc1+emat
  end if;
end $$;
create index if not exists duelos_lobby on public.duelos (prazo) where b is null;
drop function if exists public.duelo_criar(text, text, text);

-- O duelista de cada um: um código curto, como 3.topete.1.moletom. Só letras minúsculas, números e pontos.
alter table public.perfis add column if not exists boneco text check (boneco ~ '^[a-z0-9.]{1,200}$');
-- Reações: o número da última e quantas já foram, para o rival saber que chegou outra.
alter table public.duelos add column if not exists a_r smallint not null default 0, add column if not exists a_rn smallint not null default 0,
  add column if not exists b_r smallint not null default 0, add column if not exists b_rn smallint not null default 0;
create or replace function public.salvar_boneco(novo text) returns void
language sql security definer set search_path = '' as $$ update public.perfis set boneco = novo where id = auth.uid() and novo ~ '^[a-z0-9.]{1,200}$' $$;

-- Convites para quem está fora do app. O código vai no link.
--   amigo: quem abre vira amigo na hora. É para mandar direto a alguém.
--   aberto: vai em imagem publicada, então só gera um pedido de amizade.
--   duelo: guarda o lugar do rival em um duelo, e serve para uma pessoa só.
create table if not exists public.convites (
  codigo text        primary key check (codigo ~ '^[2-9a-z]{8}$'),
  dono   uuid        not null references public.perfis (id) on delete cascade,
  tipo   text        not null check (tipo in ('amigo', 'aberto', 'duelo')),
  duelo  uuid        references public.duelos (id) on delete cascade,
  usos   integer     not null default 0,
  criado timestamptz not null default now(),
  check ((tipo = 'duelo') = (duelo is not null))
);
create unique index if not exists convites_um on public.convites (dono, tipo) where tipo <> 'duelo';
create unique index if not exists convites_duelo on public.convites (duelo);
-- Quem chegou por quem. Só conta gente nova, e a recompensa sai depois da primeira lição.
create table if not exists public.chegadas (
  quem   uuid        primary key references public.perfis (id) on delete cascade,
  por    uuid        not null references public.perfis (id) on delete cascade,
  quando timestamptz not null default now(),
  valeu  timestamptz,
  check (quem <> por)
);
create index if not exists chegadas_por on public.chegadas (por);
-- Achar amigos pelo e-mail dos contatos, só de quem deixou. O app manda o e-mail embaralhado (SHA-256), nunca o contato.
alter table public.perfis add column if not exists acha text;
create index if not exists perfis_acha on public.perfis (acha) where acha is not null;
create table if not exists public.buscas (
  dono uuid not null references public.perfis (id) on delete cascade,
  dia  date not null,
  n    integer not null default 0,
  primary key (dono, dia)
);
do $$ declare t text; begin
  foreach t in array array['convites', 'chegadas', 'buscas'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

create or replace function interno.duelo_json(d public.duelos) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', d.id, 'tema', d.tema, 'versao', d.versao, 'semente', d.semente, 'total', d.total, 'criado', extract(epoch from d.criado) * 1000, 'aberto', d.aberto, 'vivo', d.vivo,
    'criei', d.a = auth.uid(), 'codigo', case when x.sou_a and d.b is null then (select codigo from public.convites where duelo = d.id) end, 'fim', x.fim, 'falta', greatest(0, extract(epoch from d.inicio - now()) * 1000)::int,
    'rival', (select jsonb_build_object('apelido', apelido, 'avatar', avatar, 'boneco', boneco) from public.perfis where id = case when x.sou_a then d.b else d.a end),
    'reacao', case when x.sou_a then jsonb_build_array(d.b_r, d.b_rn) else jsonb_build_array(d.a_r, d.a_rn) end,
    'meu', case when x.sou_a then jsonb_build_array(d.a_ac, d.a_ms) else jsonb_build_array(d.b_ac, d.b_ms) end,
    'jogou', case when x.sou_a then d.b_ac else d.a_ac end is not null,
    -- Ao vivo, o rival mostra quantas acertou e errou, nunca quais. Fora do ao vivo, nada aparece antes do seu resultado.
    'placar', case when d.vivo then case when x.sou_a then jsonb_build_array(d.b_c, d.b_e) else jsonb_build_array(d.a_c, d.a_e) end end,
    'sumiu', d.vivo and d.b is not null and not x.fim and case when x.sou_a then d.b_ac is null and d.b_vista < now() - interval '15 seconds' else d.a_ac is null and d.a_vista < now() - interval '15 seconds' end,
    'dele', case when x.fim or case when x.sou_a then d.a_ac else d.b_ac end is not null
      then case when x.sou_a then jsonb_build_array(d.b_ac, d.b_ms) else jsonb_build_array(d.a_ac, d.a_ms) end end)
  from (select d.a = auth.uid() as sou_a, d.encerrado or d.prazo < now() or (d.a_ac is not null and d.b_ac is not null) as fim) x $$;

create or replace function interno.duelo_limpa() returns void language sql set search_path = '' as $$
  delete from public.duelos where b is null and (vivo and a_vista < now() - interval '1 minute' or prazo < now() - interval '1 day') $$;

-- Entra em uma sala. Se duas pessoas tocarem juntas, só a primeira consegue.
create or replace function public.duelo_entrar(qual uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); d public.duelos;
begin
  if not exists (select 1 from public.perfis where id = eu and not suspenso) then return jsonb_build_object('erro', 'entrar'); end if;
  update public.duelos x set b = eu, b_vista = now(), criado = now(), inicio = case when vivo then now() + interval '9 seconds' end,
      prazo = now() + interval '1 hour'
    where x.id = qual and x.aberto and x.b is null and x.a <> eu and x.prazo > now() and not interno.bloqueado(x.a, eu)
      and (x.vivo and x.a_vista > now() - interval '15 seconds' or not x.vivo and x.a_ac is not null) returning * into d;
  if d.id is null then return jsonb_build_object('erro', 'saiu'); end if;
  delete from public.duelos where a = eu and b is null and vivo; -- quem entrou em um duelo não segue esperando em outro
  return interno.duelo_json(d);
end $$;

-- alvo vazio abre uma sala ao vivo. Se já houver alguém esperando no mesmo tema e tamanho, os dois se encontram na hora.
create or replace function public.duelo_criar(qual_tema text, qual_versao text, quantas int, alvo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); r uuid; d public.duelos; j jsonb;
begin
  if not exists (select 1 from public.perfis where id = eu and not suspenso) then return jsonb_build_object('erro', 'entrar'); end if;
  if quantas not in (5, 10, 15) then return jsonb_build_object('erro', 'invalido'); end if;
  perform interno.duelo_limpa();
  delete from public.duelos where (a = eu or b = eu) and criado < now() - interval '60 days' or a = eu and b is null and vivo;
  if (select count(*) from public.duelos where (a = eu and a_ac is null or b = eu and b_ac is null) and not encerrado and prazo > now()) >= 10
    or (select count(*) from public.duelos where a = eu and criado > now() - interval '1 day') >= 40 then return jsonb_build_object('erro', 'muitos'); end if;
  if coalesce(alvo, '') <> '' then
    r := interno.achar(alvo);
    if r is null or not interno.amigos(r, eu) then return jsonb_build_object('erro', 'nao_amigo'); end if;
    insert into public.duelos (tema, versao, semente, total, a, b, aberto) values (qual_tema, qual_versao, floor(random() * 2000000000)::int, quantas, eu, r, false) returning * into d;
    return interno.duelo_json(d);
  end if;
  for r in select x.id from public.duelos x join public.perfis p on p.id = x.a where x.b is null and x.vivo and x.tema = qual_tema and x.versao = qual_versao and x.total = quantas and x.a <> eu
      and x.a_vista > now() - interval '15 seconds' and not p.suspenso and not interno.bloqueado(x.a, eu) order by x.criado limit 3 loop
    j := public.duelo_entrar(r); if not j ? 'erro' then return j; end if;
  end loop;
  insert into public.duelos (tema, versao, semente, total, a, aberto, vivo, a_vista, prazo) values (qual_tema, qual_versao, floor(random() * 2000000000)::int, quantas, eu, true, true, now(), now() + interval '1 hour') returning * into d;
  return interno.duelo_json(d);
end $$;

-- Quem cansou de esperar joga sozinho, e o duelo fica em aberto para alguém responder em até 2 dias.
create or replace function public.duelo_soltar(qual uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.duelos;
begin
  update public.duelos set vivo = false, prazo = now() + interval '2 days' where id = qual and a = auth.uid() and b is null returning * into d;
  return case when d.id is null then null else interno.duelo_json(d) end;
end $$;

-- Reação de uma lista fixa do app, sem texto. No máximo 40 por pessoa em cada duelo.
create or replace function public.duelo_reagir(qual uuid, reacao int) returns void
language sql security definer set search_path = '' as $$
  update public.duelos set a_r = case when a = auth.uid() then reacao else a_r end, a_rn = case when a = auth.uid() then a_rn + 1 else a_rn end,
      b_r = case when b = auth.uid() then reacao else b_r end, b_rn = case when b = auth.uid() then b_rn + 1 else b_rn end
    where id = qual and b is not null and reacao between 0 and 30 and (a = auth.uid() and a_rn < 40 or b = auth.uid() and b_rn < 40) and criado > now() - interval '10 days' $$;

-- Quem está esperando agora: salas com sinal recente e duelos em aberto que o criador já jogou.
create or replace function public.lobby() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  if not exists (select 1 from public.perfis where id = auth.uid()) then return '[]'; end if;
  perform interno.duelo_limpa();
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'tema', x.tema, 'versao', x.versao, 'total', x.total, 'vivo', x.vivo, 'apelido', x.apelido, 'avatar', x.avatar, 'boneco', x.boneco) order by x.vivo desc, x.criado), '[]') into r from (
    select d.*, p.apelido, p.avatar, p.boneco from public.duelos d join public.perfis p on p.id = d.a
    where d.b is null and d.aberto and d.a <> auth.uid() and d.prazo > now() and not p.suspenso and not interno.bloqueado(d.a, auth.uid())
      and (d.vivo and d.a_vista > now() - interval '15 seconds' or not d.vivo and d.a_ac is not null)
    order by d.vivo desc, d.criado limit 40) x;
  return r;
end $$;

-- Sinal de vida e contagem parcial. É também aqui que um duelo ao vivo termina quando o rival some:
-- você já acabou e ele está há 45 segundos sem sinal.
create or replace function public.duelo_estado(qual uuid, certas int, erradas int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.duelos; eu uuid := auth.uid();
begin
  if certas not between 0 and 15 or erradas not between 0 and 15 then return null; end if;
  update public.duelos set
      a_vista = case when a = eu then now() else a_vista end, b_vista = case when b = eu then now() else b_vista end,
      a_c = case when a = eu and a_ac is null then greatest(a_c, certas) else a_c end, a_e = case when a = eu and a_ac is null then greatest(a_e, erradas) else a_e end,
      b_c = case when b = eu and b_ac is null then greatest(b_c, certas) else b_c end, b_e = case when b = eu and b_ac is null then greatest(b_e, erradas) else b_e end,
      encerrado = encerrado or vivo and b is not null and (a = eu and a_ac is not null and b_ac is null and b_vista < now() - interval '45 seconds' or b = eu and b_ac is not null and a_ac is null and a_vista < now() - interval '45 seconds')
    where id = qual and eu in (a, b) returning * into d;
  return case when d.id is null then null else interno.duelo_json(d) end;
end $$;

create or replace function public.duelo_enviar(qual uuid, ac int, tempo int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d public.duelos; eu uuid := auth.uid();
begin
  if tempo > 86400000 then return null; end if;
  update public.duelos set a_ac = case when a = eu then ac else a_ac end, a_ms = case when a = eu then tempo else a_ms end, a_c = case when a = eu then ac else a_c end, a_e = case when a = eu then total - ac else a_e end,
      b_ac = case when b = eu then ac else b_ac end, b_ms = case when b = eu then tempo else b_ms end, b_c = case when b = eu then ac else b_c end, b_e = case when b = eu then total - ac else b_e end,
      a_vista = case when a = eu then now() else a_vista end, b_vista = case when b = eu then now() else b_vista end
    where id = qual and not encerrado and prazo > now() and ac between 0 and total and tempo >= total * 500 and (a = eu and a_ac is null or b = eu and b_ac is null) and (b is not null or not vivo) returning * into d;
  return case when d.id is null then null else interno.duelo_json(d) end;
end $$;

create or replace function public.meus_duelos() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(interno.duelo_json(d) order by d.criado desc), '[]') from (
    select * from public.duelos d where auth.uid() in (d.a, d.b) and (d.b is null or not interno.bloqueado(d.a, d.b)) and not (d.b is null and d.vivo) order by criado desc limit 40) d $$;

-- Fechar a sala, recusar um convite ou desistir de um que ninguém jogou.
create or replace function public.duelo_apagar(qual uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.duelos where id = qual and (a = auth.uid() and (b is null or b_ac is null and a_ac is null and not vivo) or b = auth.uid() and b_ac is null and not aberto) $$;

create or replace function interno.codigo() returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('23456789abcdefghjkmnpqrstuvwxyz', get_byte(u.b, i) % 31 + 1, 1), '')
  from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') as b) u, unnest(array[0, 1, 2, 3, 4, 5, 9, 10]) as i $$;

-- Meu código fixo de amigo ou de publicação. trocar inutiliza o link antigo.
create or replace function public.convite_meu(qual text, trocar boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if qual not in ('amigo', 'aberto') or not exists (select 1 from public.perfis where id = auth.uid() and not suspenso) then return null; end if;
  if trocar then delete from public.convites where dono = auth.uid() and tipo = qual; end if;
  insert into public.convites (codigo, dono, tipo) values (interno.codigo(), auth.uid(), qual) on conflict (dono, tipo) where tipo <> 'duelo' do nothing;
  select codigo into c from public.convites where dono = auth.uid() and tipo = qual;
  return c;
end $$;

-- Duelo para alguém que ainda não está no app: fora da lista pública, com 7 dias para aceitar e jogar.
create or replace function public.duelo_convidar(qual_tema text, qual_versao text, quantas int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); d public.duelos;
begin
  if not exists (select 1 from public.perfis where id = eu and not suspenso) then return jsonb_build_object('erro', 'entrar'); end if;
  if quantas not in (5, 10, 15) then return jsonb_build_object('erro', 'invalido'); end if;
  perform interno.duelo_limpa();
  if (select count(*) from public.duelos where a = eu and b is null and not aberto and prazo > now()) >= 10
    or (select count(*) from public.duelos where a = eu and criado > now() - interval '1 day') >= 40 then return jsonb_build_object('erro', 'muitos'); end if;
  insert into public.duelos (tema, versao, semente, total, a, aberto, prazo) values (qual_tema, qual_versao, floor(random() * 2000000000)::int, quantas, eu, false, now() + interval '7 days') returning * into d;
  insert into public.convites (codigo, dono, tipo, duelo) values (interno.codigo(), eu, 'duelo', d.id);
  return interno.duelo_json(d);
end $$;

-- O que mostrar antes de a pessoa decidir.
create or replace function public.convite_ver(cod text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('tipo', c.tipo, 'apelido', p.apelido, 'avatar', p.avatar, 'boneco', p.boneco, 'meu', c.dono = auth.uid(),
    'laco', case when interno.amigos(p.id, auth.uid()) then 'amigo' else 'nenhum' end,
    'duelo', case when d.id is not null then jsonb_build_object('id', d.id, 'tema', d.tema, 'versao', d.versao, 'total', d.total, 'jogou', d.a_ac is not null, 'vago', d.b is null and d.prazo > now(), 'sou', d.b = auth.uid()) end)
  from public.convites c join public.perfis p on p.id = c.dono left join public.duelos d on d.id = c.duelo
  where auth.uid() is not null and c.codigo = lower(cod) and not p.suspenso and not interno.bloqueado(p.id, auth.uid()) $$;

create or replace function public.convite_aceitar(cod text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); c public.convites; d public.duelos; novo boolean := false; laco text := 'amigo';
begin
  if not exists (select 1 from public.perfis where id = eu and not suspenso) then return jsonb_build_object('erro', 'entrar'); end if;
  select x.* into c from public.convites x join public.perfis p on p.id = x.dono
    where x.codigo = lower(cod) and x.dono <> eu and not p.suspenso and not interno.bloqueado(p.id, eu) for update of x;
  if c.codigo is null or c.tipo = 'amigo' and c.usos >= 200 then return jsonb_build_object('erro', 'saiu'); end if;
  if c.tipo = 'duelo' then
    update public.duelos set b = eu, prazo = greatest(prazo, now() + interval '3 days') where id = c.duelo and b is null and prazo > now() returning * into d;
    if d.id is null then
      select * into d from public.duelos where id = c.duelo and b = eu;
      if d.id is null then return jsonb_build_object('erro', 'saiu'); end if;
    end if;
  end if;
  if not interno.amigos(c.dono, eu) then
    if c.tipo = 'aberto' then
      insert into public.amizades (de, para) values (eu, c.dono) on conflict do nothing;
      laco := 'pedido';
    else
      delete from public.amizades where de = eu and para = c.dono or de = c.dono and para = eu;
      insert into public.amizades (de, para, aceita) values (c.dono, eu, true);
    end if;
  end if;
  update public.convites set usos = usos + 1 where codigo = c.codigo;
  -- Conta criada há até 7 dias é gente nova. Quem já usava o app faz amizade, mas não rende moedas.
  if exists (select 1 from auth.users where id = eu and created_at > now() - interval '7 days') then
    insert into public.chegadas (quem, por) select eu, c.dono where not exists (select 1 from public.chegadas where quem = c.dono and por = eu) on conflict do nothing;
    novo := found;
  end if;
  return jsonb_build_object('laco', laco, 'novo', novo, 'duelo', case when d.id is not null then interno.duelo_json(d) end);
end $$;

-- A primeira lição de quem chegou. Devolve true uma vez, e aí os dois lados ganham.
create or replace function public.convite_valeu() returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.chegadas set valeu = now() where quem = auth.uid() and valeu is null;
  return found;
end $$;

-- Quem veio pelos meus convites. paga: até 10 pessoas por mês.
create or replace function public.meus_convidados() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('apelido', apelido, 'avatar', avatar, 'boneco', boneco, 'cod', cod, 'valeu', valeu is not null, 'paga', valeu is not null and n <= 10) order by quando desc), '[]') from (
    select p.apelido, p.avatar, p.boneco, substr(md5(c.quem::text), 1, 12) as cod, c.valeu, c.quando,
      row_number() over (partition by date_trunc('month', c.valeu) order by c.valeu, c.quem) as n
    from public.chegadas c join public.perfis p on p.id = c.quem where c.por = auth.uid() and not interno.bloqueado(p.id, auth.uid())) x $$;

create or replace function public.achar_por_email(sim boolean) returns void
language sql security definer set search_path = '' as $$
  update public.perfis set acha = case when sim then (select encode(sha256(convert_to(lower(trim(u.email)), 'UTF8')), 'hex') from auth.users u where u.id = auth.uid()) end where id = auth.uid() $$;

-- No máximo 300 contatos por dia, para ninguém usar a busca como lista de quem está no app.
create or replace function public.achar_contatos(quais text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare q int := least(coalesce(array_length(quais, 1), 0), 100); r jsonb;
begin
  if q = 0 or not exists (select 1 from public.perfis where id = auth.uid() and not suspenso) then return '[]'; end if;
  insert into public.buscas as b (dono, dia, n) values (auth.uid(), interno.hoje(), q) on conflict (dono, dia) do update set n = b.n + q where b.n + q <= 300;
  if not found then return '[]'; end if;
  delete from public.buscas where dono = auth.uid() and dia < interno.hoje();
  select coalesce(jsonb_agg(jsonb_build_object('h', p.acha, 'apelido', p.apelido, 'boneco', p.boneco, 'laco', case when interno.amigos(p.id, auth.uid()) then 'amigo'
      when exists (select 1 from public.amizades where de = auth.uid() and para = p.id) then 'enviado' when exists (select 1 from public.amizades where de = p.id and para = auth.uid()) then 'recebido' else 'nenhum' end)), '[]') into r
  from public.perfis p where p.acha = any (quais[1:100]) and p.id <> auth.uid() and not p.suspenso and not interno.bloqueado(p.id, auth.uid());
  return r;
end $$;

-- Missões de hoje: até três, cada uma com o código, quanto já fez e o alvo. O app escreve o texto.
alter table public.perfis add column if not exists mis jsonb;
alter table public.perfis add column if not exists mis_dia date;
create or replace function public.salvar_missoes(quais jsonb) returns void
language sql security definer set search_path = '' as $$
  update public.perfis set mis_dia = interno.hoje(), mis = (
    select coalesce(jsonb_agg(jsonb_build_array(x ->> 0, least(greatest((x ->> 1)::int, 0), 9999), least(greatest((x ->> 2)::int, 1), 9999))), '[]')
    from (select x from jsonb_array_elements(quais) with ordinality as e(x, n) where n <= 3) z where x ->> 0 ~ '^[a-z0-9]{1,8}$')
  where id = auth.uid() and jsonb_typeof(quais) = 'array' $$;

-- Quem está estudando hoje: eu, meus amigos e perfis abertos a todos, com as missões do dia.
create or replace function public.gente_hoje() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('apelido', apelido, 'avatar', avatar, 'boneco', boneco, 'missoes', mis, 'amigo', amigo) order by amigo desc, feitas desc, apelido), '[]') from (
    select p.apelido, p.avatar, p.boneco, p.mis, interno.amigos(p.id, auth.uid()) as amigo,
      (select count(*) from jsonb_array_elements(p.mis) m where (m ->> 1)::int >= (m ->> 2)::int) as feitas
    from public.perfis p
    where exists (select 1 from public.perfis where id = auth.uid()) and p.id <> auth.uid() and p.mis_dia = interno.hoje() and not p.suspenso
      and not interno.bloqueado(p.id, auth.uid()) and (p.quem = 'todos' or interno.amigos(p.id, auth.uid()))
    order by 5 desc, 6 desc, p.apelido limit 30) x $$;

-- Os 10 melhores de várias corridas ou problemas do dia, de uma vez, com a minha posição.
create or replace function public.disputas(quais text[], qual_dia date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(q, r), '{}') from (
    select q, (select jsonb_build_object('n', count(*), 'lista', coalesce(jsonb_agg(jsonb_build_object('pos', pos, 'apelido', apelido, 'avatar', avatar,
        'boneco', (select f.boneco from public.perfis f where f.id = l.dono), 'ac', acertos, 'de', total, 'ms', ms, 'eu', dono = auth.uid(), 'primeiro', primeiro) order by pos, quando) filter (where ordem <= 10 or dono = auth.uid()), '[]'))
      from (select x.*, row_number() over (order by x.pos, x.quando) as ordem from interno.desafio_lista(q, case when q like 'c.%' then date_trunc('week', qual_dia)::date else qual_dia end) x) l) as r
    from unnest(quais[1:40]) as q where exists (select 1 from public.perfis where id = auth.uid())) z $$;


-- Sai do social: some perfil, pontos, amigos e incentivos. O progresso de estudo continua.
create or replace function public.sair_social() returns void
language sql security definer set search_path = '' as $$ delete from public.perfis where id = auth.uid(); $$;

do $$ declare f text; begin
  foreach f in array array['salvar_perfil(text,int,text,boolean,jsonb)', 'enviar_pontos(jsonb)', 'ranking(text,text,boolean)', 'ver_perfil(text)', 'pedir_amizade(text)', 'desfazer_amizade(text)', 'incentivar(text,int)', 'bloquear(text)', 'desbloquear(text)', 'denunciar(text,text)', 'minha_rede()', 'sair_social()', 'publicar(text,text,int,text)', 'mural(bigint,boolean,text)', 'reagir(bigint,int)', 'apagar_publicacao(bigint)', 'desafio_enviar(text,date,int,int,int)', 'desafio_ranking(text,date)', 'desafio_resumo(text[],date)', 'duelo_criar(text,text,int,text)', 'duelo_entrar(uuid)', 'duelo_soltar(uuid)', 'duelo_reagir(uuid,int)', 'salvar_boneco(text)', 'duelo_estado(uuid,int,int)', 'lobby()', 'duelo_enviar(uuid,int,int)', 'meus_duelos()', 'duelo_apagar(uuid)', 'convite_meu(text,boolean)', 'duelo_convidar(text,text,int)', 'convite_ver(text)', 'convite_aceitar(text)', 'convite_valeu()', 'meus_convidados()', 'achar_por_email(boolean)', 'achar_contatos(text[])', 'salvar_missoes(jsonb)', 'gente_hoje()', 'disputas(text[],date)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ---------------------------------------------------------------------------------------------
-- Planos e administração.
-- Quem é administrador só se define aqui no SQL Editor, nunca pelo app:
--   insert into public.admins select id from auth.users where email = 'seu@email.com' on conflict do nothing;
create table if not exists public.admins (id uuid primary key references auth.users (id) on delete cascade);
create table if not exists public.plataforma (
  id              int     primary key default 1 check (id = 1),
  cobrar          boolean not null default false,  -- desligado, todo mundo usa tudo sem limite
  limite_cursos   int     check (limite_cursos >= 0),     -- vazio = sem limite
  limite_tarefas  int     check (limite_tarefas >= 0),    -- lições, provas e listas por dia
  limite_revisoes int     check (limite_revisoes >= 0),             -- cartões por dia
  dias_teste      int     not null default 7 check (dias_teste between 0 and 365)
);
-- O preço agora é o da Play Store. As colunas do tempo do Pix saem.
alter table public.plataforma drop column if exists preco_mes, drop column if exists preco_ano, drop column if exists pagamento, drop column if exists link;
insert into public.plataforma default values on conflict do nothing;
-- Vidas: cada erro gasta uma. Entraram na versão 1.2, no lugar do limite de cursos e de tarefas por dia.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'plataforma' and column_name = 'limite_vidas') then
    alter table public.plataforma add column limite_vidas int default null check (limite_vidas >= 1), -- vazio = sem limite
      add column horas_vida int not null default 4 check (horas_vida between 1 and 48),
      alter column limite_cursos drop default, alter column limite_tarefas drop default;
    update public.plataforma set limite_cursos = null, limite_tarefas = null;
  end if;
end $$;
-- Limites do gratuito no xadrez: problemas e análises por dia, linhas por abertura e unidades livres em Fundamentos e em cada curso de finais.
alter table public.plataforma add column if not exists limite_puzzles int default 10 check (limite_puzzles >= 0);
alter table public.plataforma add column if not exists limite_analises int default 1 check (limite_analises >= 0);
alter table public.plataforma add column if not exists gratis_linhas int default 2 check (gratis_linhas >= 0);
alter table public.plataforma add column if not exists gratis_unidades int default 1 check (gratis_unidades >= 0);
create table if not exists public.assinaturas (
  dono      uuid        primary key references auth.users (id) on delete cascade,
  teste_em  timestamptz, -- um teste por conta
  teste_ate timestamptz,
  pago_ate  timestamptz,
  cortesia_ate timestamptz
);
-- Compras feitas na Play Store. Quem escreve aqui é só a função do servidor (nuvem/funcoes/assinatura.ts), depois de conferir com o Google.
create table if not exists public.compras (
  token   text        primary key,  -- o recibo do Google
  dono    uuid        not null references auth.users (id) on delete cascade,
  plano   text        not null default '',  -- mensal, anual...
  estado  text        not null check (estado in ('ativa', 'cancelada', 'carencia', 'suspensa', 'pausada', 'pendente', 'vencida')),
  vence   timestamptz,
  renova  boolean     not null default false,
  teste   boolean     not null default false,  -- compra de testador, sem dinheiro de verdade
  criado  timestamptz not null default now(),
  visto   timestamptz not null default now()   -- última conferência com o Google
);
create index if not exists compras_dono on public.compras (dono);
-- O caminho antigo, de pedido e aprovação à mão, acabou. A tabela só sai se estiver vazia.
drop function if exists public.pedir_assinatura(text, text), public.cancelar_pedido(), public.adm_pedidos(), public.adm_decidir(text, boolean);
do $$ declare tem boolean := false; begin
  if to_regclass('public.pedidos') is null then return; end if;
  execute 'select exists (select 1 from public.pedidos)' into tem;
  if not tem then drop table public.pedidos; end if;
end $$;
create table if not exists public.visitas (
  dono uuid not null references auth.users (id) on delete cascade,
  dia  date not null,
  primary key (dono, dia)
);
create index if not exists visitas_dia on public.visitas (dia);
create table if not exists public.registro_admin (
  id bigint generated always as identity primary key,
  quem uuid, acao text not null, alvo text, detalhe jsonb, quando timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['admins', 'plataforma', 'assinaturas', 'compras', 'visitas', 'registro_admin'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

create or replace function interno.admin() returns boolean language sql stable set search_path = '' as
  $$ select exists (select 1 from public.admins where id = auth.uid()) $$;
create or replace function interno.so_admin() returns void language plpgsql stable set search_path = '' as
  $$ begin if not interno.admin() then raise exception 'sem permissao' using errcode = '42501'; end if; end $$;
create or replace function interno.anotar(o_que text, em text, det jsonb) returns void language sql set search_path = '' as
  $$ insert into public.registro_admin (quem, acao, alvo, detalhe) values (auth.uid(), o_que, em, det) $$;
-- O que vale agora para uma pessoa: assinatura, cortesia, teste ou gratuito.
create or replace function interno.plano(p uuid) returns table (tipo text, ate timestamptz) language sql stable set search_path = '' as $$
  select x.tipo, x.ate from (
    select 'assinatura' as tipo, pago_ate as ate, 1 as o from public.assinaturas where dono = p
    union all select 'cortesia', cortesia_ate, 2 from public.assinaturas where dono = p
    union all select 'teste', teste_ate, 3 from public.assinaturas where dono = p) x
  where x.ate > now() order by x.o limit 1
$$;

create or replace function interno.dono_loja(p uuid) returns text language sql immutable set search_path = '' as
  $$ select encode(sha256(convert_to(p::text, 'UTF8')), 'hex') $$;

create or replace function public.config_publica() returns jsonb
language sql stable security definer set search_path = '' as $$ select to_jsonb(p) - 'id' from public.plataforma p $$;

create or replace function public.meu_plano() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); r jsonb;
begin
  if eu is null then return null; end if;
  insert into public.visitas values (eu, interno.hoje()) on conflict do nothing;
  select jsonb_build_object('config', public.config_publica(), 'admin', interno.admin(),
    'tipo', coalesce((select tipo from interno.plano(eu)), 'gratuito'),
    'ate', (select case when ate = 'infinity' then null else extract(epoch from ate) * 1000 end from interno.plano(eu)),
    'teste_usado', exists (select 1 from public.assinaturas where dono = eu and teste_em is not null),
    -- Código embaralhado da conta: vai junto da compra, para o Google dizer de quem ela é sem saber quem é a pessoa.
    'dono', interno.dono_loja(eu),
    'compra', (select jsonb_build_object('plano', plano, 'estado', estado, 'renova', renova, 'vence', extract(epoch from vence) * 1000, 'visto', extract(epoch from visto) * 1000)
      from public.compras where dono = eu order by (estado in ('ativa', 'cancelada', 'carencia') and vence > now()) desc, vence desc nulls last limit 1)
  ) into r;
  return r;
end $$;

create or replace function public.comecar_teste() returns text
language plpgsql security definer set search_path = '' as $$
declare c public.plataforma; eu uuid := auth.uid();
begin
  if eu is null then return 'entrar'; end if;
  select * into c from public.plataforma;
  if not c.cobrar or c.dias_teste = 0 then return 'fechado'; end if;
  if exists (select 1 from interno.plano(eu)) then return 'ja_premium'; end if;
  insert into public.assinaturas (dono, teste_em, teste_ate) values (eu, now(), now() + make_interval(days => c.dias_teste))
  on conflict (dono) do update set teste_em = excluded.teste_em, teste_ate = excluded.teste_ate where public.assinaturas.teste_em is null;
  return case when found then 'ok' else 'usado' end;
end $$;

-- As duas funções abaixo são só da função do servidor: o app não consegue chamar.
create or replace function public.loja_recibos(p_dono uuid) returns setof text
language sql stable security definer set search_path = '' as
  $$ select token from public.compras where dono = p_dono and coalesce(vence, now()) > now() - interval '90 days' order by visto desc limit 5 $$;
-- Guarda o que o Google respondeu sobre uma compra e acerta o Premium da pessoa. Uma compra vale para uma conta só.
create or replace function public.loja_gravar(p_dono uuid, p_token text, p_anterior text, p_conta text, p_plano text, p_estado text, p_vence timestamptz, p_renova boolean, p_teste boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare de uuid;
begin
  select dono into de from public.compras where token = p_token;
  if de is not null and de <> p_dono then return 'outra_conta'; end if;
  -- Compra nova que saiu de outra conta que ainda existe: fica para ela.
  if de is null and coalesce(p_conta, '') <> '' and p_conta <> interno.dono_loja(p_dono) and exists (select 1 from auth.users where interno.dono_loja(id) = p_conta) then return 'outra_conta'; end if;
  insert into public.compras as c (token, dono, plano, estado, vence, renova, teste) values (p_token, p_dono, coalesce(p_plano, ''), p_estado, p_vence, coalesce(p_renova, false), coalesce(p_teste, false))
  on conflict (token) do update set plano = case when excluded.plano = '' then c.plano else excluded.plano end, estado = excluded.estado, vence = coalesce(excluded.vence, c.vence), renova = excluded.renova, visto = now()
    where c.dono = excluded.dono;
  if not found then return 'outra_conta'; end if;
  -- A compra que esta substituiu deixa de contar.
  if coalesce(p_anterior, '') <> '' and p_estado <> 'pendente' then update public.compras set estado = 'vencida', renova = false, visto = now() where token = p_anterior and dono = p_dono and token <> p_token; end if;
  insert into public.assinaturas as a (dono, pago_ate) select p_dono, max(vence) from public.compras where dono = p_dono and estado in ('ativa', 'cancelada', 'carencia')
  on conflict (dono) do update set pago_ate = excluded.pago_ate;
  return 'ok';
end $$;
revoke all on function public.loja_recibos(uuid), public.loja_gravar(uuid, text, text, text, text, text, timestamptz, boolean, boolean) from public, anon, authenticated;
grant execute on function public.loja_recibos(uuid), public.loja_gravar(uuid, text, text, text, text, text, timestamptz, boolean, boolean) to service_role;

-- Daqui para baixo, só administradores. Toda ação que muda algo fica em registro_admin.
create or replace function public.adm_resumo() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare h date := interno.hoje(); r jsonb;
begin
  perform interno.so_admin();
  select jsonb_build_object(
    'pessoas', (select count(*) from auth.users),
    'novas7', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'novas30', (select count(*) from auth.users where created_at > now() - interval '30 days'),
    'hoje', (select count(*) from public.visitas where dia = h),
    'semana', (select count(distinct dono) from public.visitas where dia > h - 7),
    'mes', (select count(distinct dono) from public.visitas where dia > h - 30),
    -- De quem entrou entre 8 e 37 dias atrás, quantos abriram o app nos últimos 7 dias.
    'ficam_de', (select count(*) from auth.users where created_at between now() - interval '37 days' and now() - interval '8 days'),
    'ficam', (select count(*) from auth.users u where created_at between now() - interval '37 days' and now() - interval '8 days' and exists (select 1 from public.visitas where dono = u.id and dia > h - 7)),
    'assinantes', (select count(*) from public.assinaturas where pago_ate > now()),
    'renovam', (select count(distinct dono) from public.compras where estado in ('ativa', 'carencia') and renova and vence > now() and not teste),
    'saindo', (select count(distinct dono) from public.compras where vence > now() and estado in ('ativa', 'cancelada') and not renova and not teste),
    'falharam', (select count(distinct dono) from public.compras where estado in ('carencia', 'suspensa') and not teste),
    'compras_teste', (select count(distinct dono) from public.compras where teste and vence > now()),
    'cortesias', (select count(*) from public.assinaturas where cortesia_ate > now()),
    'em_teste', (select count(*) from public.assinaturas a where teste_ate > now() and not coalesce(pago_ate > now(), false)),
    'testes', (select count(*) from public.assinaturas where teste_em is not null),
    'converteram', (select count(*) from public.assinaturas a where teste_em is not null and exists (select 1 from public.compras where dono = a.dono and not teste and criado >= a.teste_em)),
    'denuncias', (select count(*) from public.denuncias d join public.perfis p on p.id = d.para where not p.suspenso),
    'respostas', (select count(*) from public.itens where tipo = 'logs' and not apagado),
    'no_ranking', (select count(*) from public.perfis),
    'dias', (select jsonb_agg(jsonb_build_object('d', d::date, 'novas', (select count(*) from auth.users where ((created_at at time zone 'America/Sao_Paulo') - interval '4 hours')::date = d::date), 'ativas', (select count(*) from public.visitas where dia = d::date)) order by d) from generate_series(h - 29, h, interval '1 day') d),
    'cursos', coalesce((select jsonb_agg(x order by x.n desc) from (select replace(id, 'c:', '') as k, count(*) as n from public.itens where tipo = 'courses' and not apagado and id like 'c:%' and dados like '%"on":true%' group by id order by count(*) desc limit 30) x), '[]')
  ) into r;
  return r;
end $$;

create or replace function public.adm_pessoas(busca text, filtro text, pular int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform interno.so_admin();
  return coalesce((select jsonb_agg(x) from (
    select u.id, u.email, extract(epoch from u.created_at) * 1000 as criada, p.apelido, coalesce(p.suspenso, false) as suspenso,
      (select max(dia) from public.visitas where dono = u.id) as visita,
      coalesce(pl.tipo, 'gratuito') as tipo, case when pl.ate = 'infinity' then null else extract(epoch from pl.ate) * 1000 end as ate
    from auth.users u left join public.perfis p on p.id = u.id left join lateral interno.plano(u.id) pl on true
    where (busca = '' or strpos(lower(coalesce(u.email, '')), lower(busca)) > 0 or strpos(coalesce(p.apelido, ''), lower(busca)) > 0)
      and (filtro = '' or coalesce(pl.tipo, 'gratuito') = filtro)
    order by u.created_at desc limit 30 offset greatest(pular, 0)) x), '[]');
end $$;

-- dias: quantos dias de cortesia; 0 tira a cortesia; -1 dá para sempre.
create or replace function public.adm_cortesia(alvo uuid, dias int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform interno.so_admin();
  insert into public.assinaturas (dono, cortesia_ate) values (alvo, case when dias < 0 then 'infinity'::timestamptz when dias = 0 then null else now() + make_interval(days => dias) end)
  on conflict (dono) do update set cortesia_ate = excluded.cortesia_ate;
  perform interno.anotar('cortesia', alvo::text, jsonb_build_object('dias', dias));
end $$;
-- Encerra na hora teste, cortesia e o acesso pago. Uma assinatura que continua ativa na Play Store volta na próxima conferência: para acabar de vez, cancele no Play Console.
create or replace function public.adm_encerrar(alvo uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform interno.so_admin();
  update public.assinaturas set pago_ate = null, cortesia_ate = null, teste_ate = null where dono = alvo;
  perform interno.anotar('encerrar', alvo::text, null);
end $$;
create or replace function public.adm_suspender(alvo uuid, sim boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform interno.so_admin();
  update public.perfis set suspenso = sim where id = alvo;
  perform interno.anotar(case when sim then 'suspender' else 'liberar' end, alvo::text, null);
end $$;

create or replace function public.adm_config(nova jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform interno.so_admin();
  update public.plataforma set cobrar = (nova->>'cobrar')::boolean, limite_cursos = (nova->>'limite_cursos')::int, limite_tarefas = (nova->>'limite_tarefas')::int, limite_revisoes = (nova->>'limite_revisoes')::int,
    limite_vidas = case when nova ? 'limite_vidas' then (nova->>'limite_vidas')::int else limite_vidas end, horas_vida = coalesce((nova->>'horas_vida')::int, horas_vida),
    limite_puzzles = case when nova ? 'limite_puzzles' then (nova->>'limite_puzzles')::int else limite_puzzles end, limite_analises = case when nova ? 'limite_analises' then (nova->>'limite_analises')::int else limite_analises end,
    gratis_linhas = case when nova ? 'gratis_linhas' then (nova->>'gratis_linhas')::int else gratis_linhas end, gratis_unidades = case when nova ? 'gratis_unidades' then (nova->>'gratis_unidades')::int else gratis_unidades end,
    dias_teste = (nova->>'dias_teste')::int
  where id = 1; -- o Supabase recusa update sem where vindo do app
  perform interno.anotar('config', null, nova);
  return public.config_publica();
end $$;

create or replace function public.adm_denuncias() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform interno.so_admin();
  return coalesce((select jsonb_agg(x) from (select p.id, p.apelido, p.suspenso, count(*) as n, jsonb_agg(distinct d.motivo) as motivos,
      (select max(t) from (select sum(xp) t from public.pontos where dono = p.id group by dia) m) as maior_dia
    from public.denuncias d join public.perfis p on p.id = d.para group by p.id order by p.suspenso, count(*) desc limit 100) x), '[]');
end $$;
create or replace function public.adm_arquivar(alvo uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform interno.so_admin();
  delete from public.denuncias where para = alvo;
  perform interno.anotar('arquivar', alvo::text, null);
end $$;

do $$ declare f text; begin
  foreach f in array array['config_publica()', 'meu_plano()', 'comecar_teste()', 'adm_resumo()', 'adm_pessoas(text,text,int)', 'adm_cortesia(uuid,int)', 'adm_encerrar(uuid)', 'adm_suspender(uuid,boolean)', 'adm_config(jsonb)', 'adm_denuncias()', 'adm_arquivar(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
grant execute on function public.config_publica() to anon; -- os limites aparecem antes do login

-- ---------- partidas pela internet ----------
-- O servidor guarda os lances e o relógio. Quem confere se o lance é legal são os dois aparelhos: um lance impossível é recusado por quem recebe.
create table if not exists public.partidas (
  id       uuid        primary key default gen_random_uuid(),
  w        uuid        references public.perfis (id) on delete cascade,
  b        uuid        references public.perfis (id) on delete cascade,
  lances   text        not null default '' check (length(lances) <= 6000),  -- e2e4 e7e5 ...
  n        int         not null default 0,
  base     int         not null check (base between 0 and 10800),           -- segundos; 0 = sem relógio
  mais     int         not null check (mais between 0 and 180),
  w_ms     int         not null, b_ms int not null,
  desde    timestamptz,                                                     -- hora do último lance
  codigo   text        unique,                                              -- só para amigo com o código
  estado   text        not null default 'espera' check (estado in ('espera', 'jogo', 'fim')),
  res      text        check (res in ('w', 'b', '=')),
  motivo   text        check (motivo in ('mate', 'tempo', 'abandono', 'acordo', 'afogamento', 'material', 'repetição', '50 lances', 'sumiu')),
  empate   text        check (empate in ('w', 'b')),                        -- quem ofereceu
  quer     text        check (quer in ('w', 'b')),                          -- quem pediu revanche
  proxima  uuid,
  w_vista  timestamptz not null default now(), b_vista timestamptz not null default now(),
  w_r int, b_r int, w_d int, b_d int,                                       -- rating antes e variação
  criado   timestamptz not null default now(),
  check (w <> b)
);
alter table public.partidas add column if not exists reac jsonb not null default '{}';  -- última reação de cada lado: {"w": [qual, contagem]}
create index if not exists partidas_espera on public.partidas (base, mais, criado) where estado = 'espera' and codigo is null;
create index if not exists partidas_w on public.partidas (w, criado desc);
create index if not exists partidas_b on public.partidas (b, criado desc);
alter table public.partidas enable row level security;
revoke all on public.partidas from anon, authenticated;
create table if not exists public.forcas (
  id uuid primary key references public.perfis (id) on delete cascade, r int not null default 1200, n int not null default 0
);
alter table public.forcas enable row level security;
revoke all on public.forcas from anon, authenticated;

create or replace function interno.partida_json(p public.partidas) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'eu', case when p.w = auth.uid() then 'w' else 'b' end, 'lances', p.lances, 'n', p.n, 'base', p.base, 'mais', p.mais, 'estado', p.estado, 'res', p.res, 'motivo', p.motivo,
    'empate', p.empate, 'reac', p.reac, 'quer', p.quer, 'proxima', p.proxima, 'codigo', p.codigo, 'd', case when p.w = auth.uid() then p.w_d else p.b_d end,
    'w_ms', case when p.estado = 'jogo' and p.base > 0 and p.n > 1 and p.n % 2 = 0 then p.w_ms - (extract(epoch from now() - p.desde) * 1000)::int else p.w_ms end,
    'b_ms', case when p.estado = 'jogo' and p.base > 0 and p.n > 1 and p.n % 2 = 1 then p.b_ms - (extract(epoch from now() - p.desde) * 1000)::int else p.b_ms end,
    'ausente', p.estado = 'jogo' and case when p.w = auth.uid() then p.b_vista else p.w_vista end < now() - interval '20 seconds',
    'w', (select jsonb_build_object('apelido', q.apelido, 'boneco', q.boneco, 'r', coalesce(p.w_r, 1200)) from public.perfis q where q.id = p.w),
    'b', (select jsonb_build_object('apelido', q.apelido, 'boneco', q.boneco, 'r', coalesce(p.b_r, 1200)) from public.perfis q where q.id = p.b))
$$;
-- Fecha a partida e acerta os ratings. Só vale para partida em jogo.
create or replace function interno.partida_fecha(qual uuid, r text, m text) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.partidas; e float; s float; kw int; kb int; dw int := 0; db int := 0;
begin
  update public.partidas set estado = 'fim', res = r, motivo = m, empate = null where id = qual and estado = 'jogo' returning * into p;
  if p.id is null or p.n < 2 then return; end if;
  if p.codigo is null then
    e := 1 / (1 + 10 ^ ((p.b_r - p.w_r) / 400.0)); s := case r when 'w' then 1 when 'b' then 0 else 0.5 end;
    select case when n < 20 then 40 else 20 end into kw from public.forcas where id = p.w; select case when n < 20 then 40 else 20 end into kb from public.forcas where id = p.b;
    dw := round(coalesce(kw, 40) * (s - e)); db := round(coalesce(kb, 40) * (e - s));
    update public.forcas f set r = greatest(100, f.r + dw), n = f.n + 1 where f.id = p.w; update public.forcas f set r = greatest(100, f.r + db), n = f.n + 1 where f.id = p.b;
  end if;
  update public.partidas set w_d = dw, b_d = db where id = p.id;
end $$;
-- Tempo esgotado ou rival sumido: resolve antes de responder.
create or replace function interno.partida_ajusta(qual uuid) returns public.partidas
language plpgsql security definer set search_path = '' as $$
declare p public.partidas; vez text; gasto int;
begin
  select * into p from public.partidas where id = qual;
  if p.estado = 'jogo' then
    vez := case when p.n % 2 = 0 then 'w' else 'b' end; gasto := (extract(epoch from now() - p.desde) * 1000)::int;
    if p.base > 0 and p.n > 1 and (case vez when 'w' then p.w_ms else p.b_ms end) - gasto < -1500 then perform interno.partida_fecha(qual, case vez when 'w' then 'b' else 'w' end, 'tempo');
    elsif (case vez when 'w' then p.w_vista else p.b_vista end) < now() - interval '75 seconds' then perform interno.partida_fecha(qual, case vez when 'w' then 'b' else 'w' end, 'sumiu'); end if;
    select * into p from public.partidas where id = qual;
  end if;
  return p;
end $$;

-- Procura alguém no mesmo ritmo, com rating parecido; se não há, abre uma vaga. Com código, a partida é só para quem o tiver e não vale rating.
create or replace function public.partida_procurar(seg int, acr int, amigo boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.partidas; eu uuid := auth.uid(); meu int; cod text;
begin
  if seg not between 0 and 10800 or acr not between 0 and 180 or not exists (select 1 from public.perfis where id = eu and not suspenso) then return null; end if;
  insert into public.forcas (id) values (eu) on conflict do nothing; select r into meu from public.forcas where id = eu;
  delete from public.partidas where estado = 'espera' and (coalesce(w, b) = eu or criado < now() - interval '1 day');
  if not amigo then
    -- Alguém acabou de entrar na vaga enquanto eu procurava de novo: é essa a partida.
    select * into p from public.partidas where estado = 'jogo' and eu in (w, b) and n = 0 and codigo is null and base = seg and mais = acr and desde > now() - interval '15 seconds' order by desde desc limit 1;
    if p.id is not null then return interno.partida_json(p); end if;
    update public.partidas set w = coalesce(w, eu), b = coalesce(b, eu), w_r = coalesce(w_r, meu), b_r = coalesce(b_r, meu), estado = 'jogo', desde = now(), w_vista = now(), b_vista = now()
      where id = (select x.id from public.partidas x where x.estado = 'espera' and x.codigo is null and x.base = seg and x.mais = acr and coalesce(x.w_vista, x.criado) > now() - interval '12 seconds'
        and abs(coalesce(x.w_r, x.b_r) - meu) < 150 + 25 * extract(epoch from now() - x.criado) order by abs(coalesce(x.w_r, x.b_r) - meu) limit 1 for update skip locked) returning * into p;
    if p.id is not null then return interno.partida_json(p); end if;
  else cod := substr(replace(gen_random_uuid()::text, '-', ''), 1, 6); end if;
  if random() < 0.5 then insert into public.partidas (w, base, mais, w_ms, b_ms, w_r, codigo) values (eu, seg, acr, seg * 1000, seg * 1000, meu, cod) returning * into p;
  else insert into public.partidas (b, base, mais, w_ms, b_ms, b_r, codigo) values (eu, seg, acr, seg * 1000, seg * 1000, meu, cod) returning * into p; end if;
  return interno.partida_json(p);
end $$;
create or replace function public.partida_entrar(cod text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.partidas; eu uuid := auth.uid(); meu int;
begin
  if not exists (select 1 from public.perfis where id = eu and not suspenso) then return null; end if;
  insert into public.forcas (id) values (eu) on conflict do nothing; select r into meu from public.forcas where id = eu;
  update public.partidas set w = coalesce(w, eu), b = coalesce(b, eu), w_r = coalesce(w_r, meu), b_r = coalesce(b_r, meu), estado = 'jogo', desde = now(), w_vista = now(), b_vista = now()
    where codigo = lower(trim(cod)) and estado = 'espera' and coalesce(w, b) <> eu returning * into p;
  return case when p.id is null then null else interno.partida_json(p) end;
end $$;
-- Sinal de vida e leitura. É chamada sem parar enquanto a tela está aberta.
create or replace function public.partida_estado(qual uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.partidas; eu uuid := auth.uid();
begin
  if not exists (select 1 from public.partidas where id = qual and eu in (w, b)) then return null; end if;
  -- Grava o sinal de vida só de 4 em 4 segundos: cada gravação custa muito mais que uma leitura.
  update public.partidas set w_vista = case when w = eu then now() else w_vista end, b_vista = case when b = eu then now() else b_vista end
    where id = qual and coalesce(case when w = eu then w_vista else b_vista end, 'epoch') < now() - interval '4 seconds';
  p := interno.partida_ajusta(qual); return interno.partida_json(p);
end $$;
-- Um lance. quantos: em que ponto quem joga acha que a partida está. fim e motivo quando o lance encerra a partida.
create or replace function public.partida_lance(qual uuid, quantos int, lance text, r text default null, m text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.partidas; eu uuid := auth.uid(); vez text; gasto int;
begin
  p := interno.partida_ajusta(qual); vez := case when p.n % 2 = 0 then 'w' else 'b' end;
  if p.id is null or eu not in (p.w, p.b) then return null; end if;
  if p.estado <> 'jogo' or p.n <> quantos or (case vez when 'w' then p.w else p.b end) <> eu or lance !~ '^[a-h][1-8][a-h][1-8][qrbn]?$' then return interno.partida_json(p); end if;
  -- Os dois primeiros lances não gastam relógio. O acréscimo entra junto.
  gasto := case when p.base > 0 and p.n > 1 then (extract(epoch from now() - p.desde) * 1000)::int - p.mais * 1000 else 0 end;
  update public.partidas set lances = trim(lances || ' ' || lance), n = n + 1, desde = now(), empate = case when empate = vez then empate end,
      w_ms = case when vez = 'w' then greatest(0, w_ms - gasto) else w_ms end, b_ms = case when vez = 'b' then greatest(0, b_ms - gasto) else b_ms end,
      w_vista = case when w = eu then now() else w_vista end, b_vista = case when b = eu then now() else b_vista end where id = qual returning * into p;
  -- Quem dá mate só pode ganhar com o próprio lance; os outros fins são empate.
  if m = 'mate' and r = vez or m in ('afogamento', 'material', 'repetição', '50 lances') and r = '=' then perform interno.partida_fecha(qual, r, m); select * into p from public.partidas where id = qual; end if;
  return interno.partida_json(p);
end $$;
-- o: desistir, empate (oferece ou aceita), recusar, revanche ou cancelar.
create or replace function public.partida_acao(qual uuid, o text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.partidas; eu uuid := auth.uid(); eu1 text; outro text; nova uuid;
begin
  select * into p from public.partidas where id = qual and eu in (w, b) for update; if p.id is null then return null; end if;
  eu1 := case when p.w = eu then 'w' else 'b' end; outro := case eu1 when 'w' then 'b' else 'w' end;
  if o = 'cancelar' and p.estado = 'espera' then delete from public.partidas where id = qual; return null;
  elsif o = 'desistir' and p.estado = 'jogo' then perform interno.partida_fecha(qual, outro, 'abandono');
  elsif o = 'empate' and p.estado = 'jogo' then if p.empate = outro then perform interno.partida_fecha(qual, '=', 'acordo'); else update public.partidas set empate = eu1 where id = qual; end if;
  elsif o = 'recusar' and p.empate = outro then update public.partidas set empate = null where id = qual;
  elsif o ~ '^r[0-7]$' and p.estado <> 'espera' then update public.partidas set reac = reac || jsonb_build_object(eu1, jsonb_build_array(substr(o, 2)::int, coalesce((reac -> eu1 ->> 1)::int, 0) + 1)) where id = qual;
  elsif o = 'revanche' and p.estado = 'fim' and p.proxima is null then
    if p.quer = outro then
      insert into public.partidas (w, b, base, mais, w_ms, b_ms, w_r, b_r, codigo, estado, desde) values (p.b, p.w, p.base, p.mais, p.base * 1000, p.base * 1000, (select r from public.forcas where id = p.b), (select r from public.forcas where id = p.w), case when p.codigo is not null then substr(replace(gen_random_uuid()::text, '-', ''), 1, 6) end, 'jogo', now()) returning id into nova;
      update public.partidas set proxima = nova where id = qual;
    else update public.partidas set quer = eu1 where id = qual; end if;
  end if;
  select * into p from public.partidas where id = qual; return interno.partida_json(p);
end $$;
-- A partida em andamento de quem voltou ao app, e a força da pessoa.
create or replace function public.minha_partida() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('r', (select r from public.forcas where id = auth.uid()), 'n', (select n from public.forcas where id = auth.uid()), 'esperando', (select count(*) from public.partidas where estado = 'espera' and codigo is null and criado > now() - interval '10 minutes' and coalesce(w, b) <> auth.uid()),
    'jogo', (select interno.partida_json(p) from public.partidas p where p.estado = 'jogo' and auth.uid() in (p.w, p.b) order by p.criado desc limit 1))
$$;
do $$ declare f text; begin
  foreach f in array array['partida_procurar(int,int,boolean)', 'partida_entrar(text)', 'partida_estado(uuid)', 'partida_lance(uuid,int,text,text,text)', 'partida_acao(uuid,text)', 'minha_partida()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
