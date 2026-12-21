-- Run in Supabase SQL Editor. Keep the bucket PRIVATE.
create extension if not exists pgcrypto;
create table if not exists public.students (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 access_code_hash text not null,
 attempts_used integer not null default 0 check (attempts_used between 0 and 3),
 teacher_override integer check (teacher_override between 0 and 20),
 teacher_note text,
 created_at timestamptz not null default now()
);
create table if not exists public.attempts (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references public.students(id) on delete cascade,
 attempt_number integer not null check (attempt_number between 1 and 3),
 selfie_path text not null,
 banner_path text not null,
 is_banner boolean not null default true,
 scores jsonb not null default '{}'::jsonb,
 total integer not null default 0 check (total between 0 and 20),
 strengths text not null default '', improve text not null default '', comment text not null default '',
 created_at timestamptz not null default now(),
 unique(student_id, attempt_number)
);
create table if not exists public.upload_rate_limits (
 bucket_key text primary key,
 hits integer not null default 0,
 window_started_at timestamptz not null default now()
);
-- Atomic attempt reservation prevents concurrent requests exceeding three attempts.
create or replace function public.reserve_student_attempt(p_student_id uuid)
returns integer language plpgsql security definer set search_path=public as $$
declare next_attempt integer;
begin
 update students set attempts_used = attempts_used + 1
 where id = p_student_id and attempts_used < 3
 returning attempts_used into next_attempt;
 if next_attempt is null then raise exception 'ATTEMPT_LIMIT'; end if;
 return next_attempt;
end; $$;
-- Basic IP rate limit: 5 uploads per 15 minutes per IP hash.
create or replace function public.check_upload_rate(p_key text)
returns boolean language plpgsql security definer set search_path=public as $$
declare allowed boolean;
begin
 insert into upload_rate_limits(bucket_key,hits,window_started_at) values(p_key,1,now())
 on conflict(bucket_key) do update set
 hits = case when upload_rate_limits.window_started_at < now() - interval '15 minutes' then 1 else upload_rate_limits.hits + 1 end,
 window_started_at = case when upload_rate_limits.window_started_at < now() - interval '15 minutes' then now() else upload_rate_limits.window_started_at end;
 select hits <= 5 into allowed from upload_rate_limits where bucket_key=p_key;
 return allowed;
end; $$;
revoke all on public.students, public.attempts, public.upload_rate_limits from anon, authenticated;
revoke all on function public.reserve_student_attempt(uuid) from public, anon, authenticated;
revoke all on function public.check_upload_rate(text) from public, anon, authenticated;
-- The server uses the Supabase service-role key, never the browser.
create or replace function public.release_student_attempt(p_student_id uuid)
returns void language sql security definer set search_path=public as $$
 update students set attempts_used=greatest(0,attempts_used-1) where id=p_student_id;
$$;
revoke all on function public.release_student_attempt(uuid) from public, anon, authenticated;
-- Private image bucket. Signed URLs are generated only after teacher-session validation.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('bannerscore-private','bannerscore-private',false,8388608,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=8388608,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
grant execute on function public.reserve_student_attempt(uuid) to service_role;
grant execute on function public.release_student_attempt(uuid) to service_role;
grant execute on function public.check_upload_rate(text) to service_role;
