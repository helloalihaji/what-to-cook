begin;
create schema if not exists lunch_private;
revoke all on schema lunch_private from public,anon,authenticated;
create table lunch_private.homes (
  owner uuid primary key references auth.users(id) on delete cascade,
  guest uuid unique references auth.users(id) on delete set null,
  invite uuid unique,
  expires timestamptz,
  revision bigint not null default 1,
  data jsonb not null,
  check (owner is distinct from guest)
);
alter table lunch_private.homes enable row level security;
revoke all on lunch_private.homes from public, anon, authenticated;
-- No direct table permissions. Only this RPC reads or mutates the private schema.
create function public.lunch(action text, payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  who uuid := auth.uid();
  h lunch_private.homes%rowtype;
  code uuid;
begin
  if who is null then raise sqlstate 'PT401' using message='Sign in'; end if;
  select * into h from lunch_private.homes where owner=who or guest=who order by (guest=who) desc nulls last limit 1;
  if action='get' then
    return jsonb_build_object('owner',coalesce(h.owner=who,true),'paired',h.guest is not null,
      'revision',coalesce(h.revision,0),'data',h.data,'house',coalesce(h.owner,who));
  elsif action='save' then
    if payload->>'house' is distinct from coalesce(h.owner,who)::text then
      raise sqlstate 'PT409' using message='Membership changed';
    end if;
    if jsonb_typeof(payload->'data'->'plan') is distinct from 'object' or
       jsonb_typeof(payload->'data'->'recipes') is distinct from 'array' or
       jsonb_array_length(payload->'data'->'recipes')<1 or octet_length(payload::text)>1500000 then
      raise sqlstate 'PT400' using message='Invalid snapshot';
    end if;
    if h.owner is null and (payload->>'revision')::bigint=0 then
      insert into lunch_private.homes(owner,data) values (who,payload->'data')
        on conflict do nothing returning * into h;
    else
      update lunch_private.homes set data=payload->'data',revision=revision+1
      where owner=h.owner and (owner=who or guest=who) and revision=(payload->>'revision')::bigint
      returning * into h;
    end if;
    if not found then raise sqlstate 'PT409' using message='Reload'; end if;
    return jsonb_build_object('revision',h.revision);
  elsif action='invite' and h.owner=who then
    code:=gen_random_uuid();
    update lunch_private.homes set invite=code, expires=now()+interval '1 day' where owner=who and guest is null;
    if found then return jsonb_build_object('code',code); end if;
  elsif action='join' and h.owner=who and h.guest is null then
    -- Invalidate any outstanding invitation from the joining account.
    update lunch_private.homes set invite=null,expires=null where owner=who and guest is null;
    if found then
      update lunch_private.homes set guest=who,invite=null,expires=null,revision=revision+1
        where owner<>who and guest is null and invite::text=payload->>'code' and expires>now();
      if found then return '{"ok":true}'::jsonb; end if;
    end if;
  elsif action='revoke' and h.owner=who then
    update lunch_private.homes set guest=null,invite=null,expires=null,revision=revision+1 where owner=who;
    return '{"ok":true}'::jsonb;
  end if;
  raise sqlstate 'PT403' using message='Forbidden';
end $$;
revoke all on function public.lunch(text,jsonb) from public,anon;
grant execute on function public.lunch(text,jsonb) to authenticated;
commit;
