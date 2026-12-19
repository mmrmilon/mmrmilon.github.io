begin;
create table public.courses (
 slug text primary key,
 title text not null,
 free boolean not null default false,
 published boolean not null default false
);
insert into public.courses values ('fde','Forward Deployed AI Engineer Masterclass',true,true);

create table public.enrollments (
 learner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 course text not null references public.courses(slug),
 enrolled_at timestamptz not null default now(),
 active boolean not null default true,
 revision integer not null default 0,
 progress jsonb check (jsonb_typeof(progress)='object' and octet_length(progress::text)<=1200000),
 updated_at timestamptz not null default now(),
 primary key (learner,course)
);
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;
revoke all on public.courses, public.enrollments from public,anon,authenticated;
grant select on public.courses to authenticated;
grant select on public.enrollments to authenticated;
grant insert(course) on public.enrollments to authenticated;
grant update(progress) on public.enrollments to authenticated;
create policy catalog on public.courses for select to authenticated using (published);
create policy own on public.enrollments for select to authenticated using
 (learner=auth.uid() and active and exists(select 1 from public.courses where slug=course and published));
create policy join_free on public.enrollments for insert to authenticated with check
 (learner=auth.uid() and exists(select 1 from public.courses where slug=course and free and published));
create policy edit_own on public.enrollments for update to authenticated using
 (learner=auth.uid() and active and exists(select 1 from public.courses where slug=course and published))
 with check (learner=auth.uid() and active);

create function public.bump_progress() returns trigger language plpgsql set search_path='' as $$
begin
 new.revision := old.revision+1;
 new.updated_at := now();
 return new;
end $$;
create trigger bump before update of progress on public.enrollments
 for each row execute function public.bump_progress();
commit;
