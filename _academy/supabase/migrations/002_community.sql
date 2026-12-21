-- The migration runner owns the transaction and the private schema.
create table academy_private.admins (
  learner uuid primary key references auth.users(id) on delete cascade
);
create table academy_private.certificates (
  learner uuid primary key references auth.users(id) on delete cascade,
  code uuid unique not null default gen_random_uuid(),
  recipient text not null check (char_length(recipient) between 1 and 80),
  issued_at timestamptz not null default now(),
  revoked boolean not null default false
);
create table academy_private.community (
  singleton boolean primary key default true check(singleton),
  coffee text check (coffee ~ '^[A-Za-z0-9_]{1,40}$')
);
insert into academy_private.community default values;
revoke all on all tables in schema academy_private from public,anon,authenticated;

create function academy_private.completed(p jsonb) returns integer
language sql immutable set search_path='' as $$
 select count(*)::integer from generate_series(0,15) w cross join generate_series(0,4) a
 where p->'weeks'->w->'done'->a = 'true'::jsonb
$$;

create function public.academy_info() returns jsonb
language sql security definer stable set search_path='' as $$
 select jsonb_build_object(
   'admin',exists(select from academy_private.admins where learner=auth.uid()),
   'coffee',(select coffee from academy_private.community),
   'certificate',(select jsonb_build_object('code',code,'revoked',revoked)
      from academy_private.certificates where learner=auth.uid()),
   'suspended',exists(select from public.enrollments where learner=auth.uid() and course='fde' and not active)
 )
$$;

create function public.academy_issue(display_name text) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 perform 1 from public.enrollments where learner=auth.uid() and course='fde' and active
   and academy_private.completed(progress)=80 for update;
 if not found or display_name is null or btrim(display_name)='' or display_name ~ '[[:cntrl:]]' then
   raise insufficient_privilege;
 end if;
 insert into academy_private.certificates(learner,recipient) values(auth.uid(),btrim(display_name))
 on conflict(learner) do nothing;
 select code into result from academy_private.certificates where learner=auth.uid() and not revoked;
 if result is null then raise insufficient_privilege; end if;
 return result;
end $$;

create function public.academy_unpublish() returns void
language sql security definer set search_path='' as $$
 delete from academy_private.certificates where learner=auth.uid() and not revoked
$$;

create function public.academy_verify(ticket uuid) returns jsonb
language sql security definer stable set search_path='' as $$
 select jsonb_build_object('recipient',c.recipient,'issued',c.issued_at)
 from academy_private.certificates c join public.enrollments e using(learner)
 where c.code=ticket and not c.revoked and e.course='fde' and e.active
$$;

create function public.academy_roster() returns jsonb
language plpgsql security definer stable set search_path='' as $$
begin
 if not exists(select from academy_private.admins where learner=auth.uid()) then raise insufficient_privilege; end if;
 return (select coalesce(jsonb_agg(jsonb_build_object(
   'id',e.learner,'email',u.email,'active',e.active,'joined',e.enrolled_at,
   'updated',case when e.revision>0 then e.updated_at end,
   'done',academy_private.completed(e.progress),
   'certificate',case when c.revoked then 'revoked' when c.code is not null then 'issued' else 'none' end,
   'weeks',array(select (select count(*) from generate_series(0,4) a
     where e.progress->'weeks'->w->'done'->a='true'::jsonb) from generate_series(0,15) w order by w)
 ) order by e.enrolled_at desc),'[]'::jsonb)
 from public.enrollments e join auth.users u on u.id=e.learner
 left join academy_private.certificates c on c.learner=e.learner where e.course='fde');
end $$;

create function public.academy_manage(operation text,target uuid,handle text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from academy_private.admins where learner=auth.uid()) then raise insufficient_privilege; end if;
 if operation='coffee' then
   update academy_private.community set coffee=nullif(handle,'') where singleton;
 elsif operation in ('pause','resume') and target<>auth.uid() then
   update public.enrollments set active=operation='resume' where learner=target and course='fde';
 elsif operation in ('revoke','reinstate') then
   update academy_private.certificates set revoked=operation='revoke' where learner=target;
 else raise insufficient_privilege;
 end if;
 if not found then raise no_data_found; end if;
end $$;

revoke execute on function public.academy_info(),public.academy_issue(text),public.academy_unpublish(),
 public.academy_verify(uuid),public.academy_roster(),public.academy_manage(text,uuid,text) from public,anon,authenticated;
grant execute on function public.academy_info(),public.academy_verify(uuid) to anon,authenticated;
grant execute on function public.academy_issue(text),public.academy_unpublish(),
 public.academy_roster(),public.academy_manage(text,uuid,text) to authenticated;

-- Bind once to the existing confirmed owner. Later email changes do not grant privileges.
insert into academy_private.admins(learner)
select id from auth.users where lower(email)='mr.milonku@gmail.com' and email_confirmed_at is not null
and (select count(*) from auth.users where lower(email)='mr.milonku@gmail.com')=1;
