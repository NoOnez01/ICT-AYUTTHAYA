-- AYUTTHAYA: ฐานข้อมูลเชื่อมงานนักเรียนกับครู
-- ตารางอยู่ใน schema "app" ซึ่งไม่เปิดผ่าน API ทุกการอ่าน/เขียนต้องผ่านฟังก์ชันใน public ด้านล่าง
-- ฟังก์ชันคืน {ok:false,error:...} แทนการ raise เพราะ raise จะยกเลิกการนับครั้งที่ใส่รหัสผิด
create extension if not exists pgcrypto with schema extensions;
create schema if not exists app;
revoke all on schema app from public, anon, authenticated;

create table app.teachers (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  name text not null,
  pass text not null,
  code text not null,
  fails int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);
create table app.rooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references app.teachers on delete cascade,
  code text not null unique,
  name text not null,
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);
create index rooms_teacher on app.rooms (teacher_id);
create table app.students (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references app.rooms on delete cascade,
  no int not null check (no between 1 and 999),
  name text not null,
  pin text,                       -- null = ครูรีเซ็ตแล้ว รอนักเรียนตั้งใหม่
  fails int not null default 0,
  locked_until timestamptz,
  state jsonb,
  rev int not null default 0,
  grade jsonb not null default '{}',
  comment text not null default '',
  graded_at timestamptz,
  state_at timestamptz,
  changed_at timestamptz not null default now(),
  unique (room_id, no)
);
create table app.sessions (
  token text primary key,         -- sha256 ของโทเคน
  teacher_id uuid references app.teachers on delete cascade,
  student_id uuid references app.students on delete cascade,
  expires_at timestamptz not null,
  check (num_nonnulls(teacher_id, student_id) = 1)
);
create index sessions_teacher on app.sessions (teacher_id);
create index sessions_student on app.sessions (student_id);
alter table app.teachers enable row level security;
alter table app.rooms enable row level security;
alter table app.students enable row level security;
alter table app.sessions enable row level security;

-- ---------- ตัวช่วยภายใน ----------
create function app.sha(p text) returns text language sql immutable set search_path = '' as
$$ select encode(extensions.digest(convert_to(p, 'UTF8'), 'sha256'), 'hex') $$;
-- แปลงเป็น sha256 ก่อน เพราะ bcrypt ตัดที่ 72 ไบต์ (อักษรไทยตัวละ 3 ไบต์)
create function app.hash(p text) returns text language sql volatile set search_path = '' as
$$ select extensions.crypt(app.sha(p), extensions.gen_salt('bf', 8)) $$;
create function app.same(p text, h text) returns boolean language sql stable set search_path = '' as
$$ select coalesce(extensions.crypt(app.sha(p), h) = h, false) $$;
create function app.err(p text) returns jsonb language sql immutable set search_path = '' as
$$ select jsonb_build_object('ok', false, 'error', p) $$;
create function app.wait_left(p timestamptz) returns jsonb language sql stable set search_path = '' as
$$ select jsonb_build_object('ok', false, 'error', 'locked', 'wait', ceil(extract(epoch from p - now()))::int) $$;
create function app.random_code(n int) returns text language sql volatile set search_path = '' as
$$ with b as materialized (select extensions.gen_random_bytes(n) x)
   select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', (get_byte(b.x, i) & 31) + 1, 1), '') from b, generate_series(0, n - 1) i $$;
-- ผิดครบทุก 5 ครั้ง: รอ 5 นาที แล้วเพิ่มเป็นสองเท่า สูงสุด 1 ชั่วโมง
create function app.lock_for(p_fails int) returns timestamptz language sql stable set search_path = '' as
$$ select case when p_fails % 5 = 0 then now() + least(interval '1 hour', interval '5 minutes' * power(2, least(p_fails / 5 - 1, 5))) end $$;
create function app.new_session(p_teacher uuid, p_student uuid) returns text language plpgsql volatile set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from app.sessions where expires_at < now();
  insert into app.sessions values (app.sha(t), p_teacher, p_student, now() + case when p_teacher is null then interval '180 days' else interval '7 days' end);
  return t;
end $$;
create function app.teacher_of(p_token text) returns uuid language sql stable set search_path = '' as
$$ select teacher_id from app.sessions where token = app.sha(p_token) and expires_at > now() $$;
create function app.student_of(p_token text) returns uuid language sql stable set search_path = '' as
$$ select student_id from app.sessions where token = app.sha(p_token) and expires_at > now() $$;
create function app.owns(p_teacher uuid, p_student uuid) returns boolean language sql stable set search_path = '' as
$$ select exists (select 1 from app.students s join app.rooms r on r.id = s.room_id where s.id = p_student and r.teacher_id = p_teacher) $$;

-- ---------- ครู ----------
create function public.teacher_register(p_user text, p_name text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_user text := lower(btrim(coalesce(p_user, ''))); v_id uuid; v_code text := app.random_code(12);
begin
  if char_length(v_user) not between 3 and 60 or char_length(coalesce(p_pass, '')) not between 8 and 200 then return app.err('invalid'); end if;
  if (select count(*) from app.teachers where created_at > now() - interval '1 hour') >= 20 then return app.err('busy'); end if;
  insert into app.teachers (username, name, pass, code)
    values (v_user, left(coalesce(nullif(btrim(p_name), ''), v_user), 60), app.hash(p_pass), app.hash(v_code))
    on conflict (username) do nothing returning id into v_id;
  if v_id is null then return app.err('taken'); end if;
  return jsonb_build_object('ok', true, 'token', app.new_session(v_id, null), 'user', v_user, 'code', v_code);
end $$;

create function public.teacher_login(p_user text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v app.teachers;
begin
  select * into v from app.teachers where username = lower(btrim(coalesce(p_user, ''))) for update;
  if not found then return app.err('credentials'); end if;
  if v.locked_until > now() then return app.wait_left(v.locked_until); end if;
  if not app.same(coalesce(p_pass, ''), v.pass) then
    update app.teachers set fails = fails + 1, locked_until = app.lock_for(fails + 1) where id = v.id;
    return app.err('credentials');
  end if;
  update app.teachers set fails = 0, locked_until = null where id = v.id;
  return jsonb_build_object('ok', true, 'token', app.new_session(v.id, null), 'user', v.username, 'name', v.name);
end $$;

create function public.teacher_recover(p_user text, p_code text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v app.teachers; v_code text := app.random_code(12);
begin
  if char_length(coalesce(p_pass, '')) not between 8 and 200 then return app.err('invalid'); end if;
  select * into v from app.teachers where username = lower(btrim(coalesce(p_user, ''))) for update;
  if not found then return app.err('credentials'); end if;
  if v.locked_until > now() then return app.wait_left(v.locked_until); end if;
  if not app.same(upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')), v.code) then
    update app.teachers set fails = fails + 1, locked_until = app.lock_for(fails + 1) where id = v.id;
    return app.err('credentials');
  end if;
  update app.teachers set pass = app.hash(p_pass), code = app.hash(v_code), fails = 0, locked_until = null where id = v.id;
  delete from app.sessions where teacher_id = v.id;
  return jsonb_build_object('ok', true, 'token', app.new_session(v.id, null), 'user', v.username, 'name', v.name, 'code', v_code);
end $$;

create function public.teacher_password(p_token text, p_old text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v app.teachers;
begin
  select * into v from app.teachers where id = app.teacher_of(p_token) for update;
  if not found then return app.err('session'); end if;
  if char_length(coalesce(p_pass, '')) not between 8 and 200 then return app.err('invalid'); end if;
  if v.locked_until > now() then return app.wait_left(v.locked_until); end if;
  if not app.same(coalesce(p_old, ''), v.pass) then
    update app.teachers set fails = fails + 1, locked_until = app.lock_for(fails + 1) where id = v.id;
    return app.err('credentials');
  end if;
  update app.teachers set pass = app.hash(p_pass), fails = 0 where id = v.id;
  delete from app.sessions where teacher_id = v.id and token <> app.sha(p_token);
  return jsonb_build_object('ok', true);
end $$;

create function public.teacher_delete(p_token text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v app.teachers;
begin
  select * into v from app.teachers where id = app.teacher_of(p_token) for update;
  if not found then return app.err('session'); end if;
  if v.locked_until > now() then return app.wait_left(v.locked_until); end if;
  if not app.same(coalesce(p_pass, ''), v.pass) then
    update app.teachers set fails = fails + 1, locked_until = app.lock_for(fails + 1) where id = v.id;
    return app.err('credentials');
  end if;
  delete from app.teachers where id = v.id;
  return jsonb_build_object('ok', true);
end $$;

create function public.session_end(p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  delete from app.sessions where token = app.sha(p_token);
  return jsonb_build_object('ok', true);
end $$;

create function public.room_create(p_token text, p_name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_t uuid; v app.rooms;
begin
  select id into v_t from app.teachers where id = app.teacher_of(p_token) for update;
  if v_t is null then return app.err('session'); end if;
  if btrim(coalesce(p_name, '')) = '' then return app.err('invalid'); end if;
  if (select count(*) from app.rooms where teacher_id = v_t) >= 20 then return app.err('full'); end if;
  loop
    insert into app.rooms (teacher_id, code, name) values (v_t, app.random_code(6), left(btrim(p_name), 40)) on conflict (code) do nothing returning * into v;
    exit when found;
  end loop;
  return jsonb_build_object('ok', true, 'id', v.id, 'code', v.code);
end $$;

create function public.room_open(p_token text, p_room uuid, p_open boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_t uuid := app.teacher_of(p_token);
begin
  if v_t is null then return app.err('session'); end if;
  update app.rooms set is_open = coalesce(p_open, false) where id = p_room and teacher_id = v_t;
  if not found then return app.err('missing'); end if;
  return jsonb_build_object('ok', true);
end $$;

create function public.room_delete(p_token text, p_room uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_t uuid := app.teacher_of(p_token);
begin
  if v_t is null then return app.err('session'); end if;
  delete from app.rooms where id = p_room and teacher_id = v_t;
  if not found then return app.err('missing'); end if;
  return jsonb_build_object('ok', true);
end $$;

-- ห้องทั้งหมด + รายชื่อ id ปัจจุบัน + เฉพาะนักเรียนที่เปลี่ยนตั้งแต่ p_since (ลดปริมาณข้อมูล)
create function public.teacher_sync(p_token text, p_since timestamptz default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_t uuid := app.teacher_of(p_token);
begin
  if v_t is null then return app.err('session'); end if;
  return jsonb_build_object('ok', true, 'now', now(),
    'rooms', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'code', r.code, 'name', r.name, 'open', r.is_open) order by r.created_at), '[]') from app.rooms r where r.teacher_id = v_t),
    'ids', (select coalesce(jsonb_agg(s.id), '[]') from app.students s join app.rooms r on r.id = s.room_id where r.teacher_id = v_t),
    'students', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'room', r.id, 'no', s.no, 'name', s.name, 'state', s.state, 'rev', s.rev,
        'grade', s.grade, 'comment', s.comment, 'at', s.state_at, 'pin', s.pin is not null)), '[]')
      from app.students s join app.rooms r on r.id = s.room_id where r.teacher_id = v_t and (p_since is null or s.changed_at > p_since - interval '10 seconds')));
end $$;

create function public.student_grade(p_token text, p_student uuid, p_grade jsonb, p_comment text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_t uuid := app.teacher_of(p_token);
begin
  if v_t is null then return app.err('session'); end if;
  if jsonb_typeof(p_grade) is distinct from 'object' or length(p_grade::text) > 2000 then return app.err('invalid'); end if;
  if not app.owns(v_t, p_student) then return app.err('missing'); end if;
  update app.students set grade = p_grade, comment = left(coalesce(p_comment, ''), 1000), graded_at = now(), changed_at = now() where id = p_student;
  return jsonb_build_object('ok', true);
end $$;

create function public.student_reset(p_token text, p_student uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_t uuid := app.teacher_of(p_token);
begin
  if v_t is null then return app.err('session'); end if;
  if not app.owns(v_t, p_student) then return app.err('missing'); end if;
  update app.students set pin = null, fails = 0, locked_until = null, changed_at = now() where id = p_student;
  delete from app.sessions where student_id = p_student;
  return jsonb_build_object('ok', true);
end $$;

create function public.student_delete(p_token text, p_student uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_t uuid := app.teacher_of(p_token);
begin
  if v_t is null then return app.err('session'); end if;
  if not app.owns(v_t, p_student) then return app.err('missing'); end if;
  delete from app.students where id = p_student;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- นักเรียน ----------
create function app.student_view(p_id uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('ok', true, 'no', s.no, 'name', s.name, 'room', r.name, 'rev', s.rev, 'state', s.state, 'grade', s.grade, 'comment', s.comment, 'gradedAt', s.graded_at)
  from app.students s join app.rooms r on r.id = s.room_id where s.id = p_id $$;

create function public.student_join(p_code text, p_no int, p_name text, p_pin text, p_new boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room app.rooms; v app.students; v_name text := left(btrim(coalesce(p_name, '')), 40);
begin
  if p_no is null or p_no not between 1 and 999 or coalesce(p_pin, '') !~ '^[0-9]{4,6}$' then return app.err('invalid'); end if;
  select * into v_room from app.rooms where code = upper(btrim(coalesce(p_code, '')));
  if not found then return app.err('room'); end if;
  select * into v from app.students where room_id = v_room.id and no = p_no for update;
  if p_new then
    if v_name = '' then return app.err('invalid'); end if;
    if v.id is not null then
      if v.pin is not null then return app.err('taken'); end if;
      update app.students set pin = app.hash(p_pin), name = v_name, changed_at = now() where id = v.id; -- ครูรีเซ็ต PIN ไว้ งานเดิมยังอยู่
    else
      perform 1 from app.rooms where id = v_room.id for update;
      if not v_room.is_open then return app.err('closed'); end if;
      if (select count(*) from app.students where room_id = v_room.id) >= 70 then return app.err('full'); end if;
      insert into app.students (room_id, no, name, pin) values (v_room.id, p_no, v_name, app.hash(p_pin)) on conflict (room_id, no) do nothing returning * into v;
      if not found then return app.err('taken'); end if;
    end if;
  else
    if v.id is null then return app.err('nostudent'); end if;
    if v.pin is null then return app.err('reset'); end if;
    if v.locked_until > now() then return app.wait_left(v.locked_until); end if;
    if not app.same(p_pin, v.pin) then
      update app.students set fails = fails + 1, locked_until = app.lock_for(fails + 1) where id = v.id;
      return app.err('pin');
    end if;
    update app.students set fails = 0, locked_until = null where id = v.id;
  end if;
  return app.student_view(v.id) || jsonb_build_object('token', app.new_session(null, v.id));
end $$;

create function public.student_pull(p_token text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_s uuid := app.student_of(p_token);
begin
  if v_s is null then return app.err('session'); end if;
  return app.student_view(v_s);
end $$;

-- p_rev = ฉบับที่เครื่องนี้เห็นล่าสุด ถ้าไม่ตรงแปลว่ามีอีกเครื่องบันทึกไปก่อน จึงไม่เขียนทับ
create function public.student_push(p_token text, p_rev int, p_state jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_s uuid := app.student_of(p_token); v_rev int;
begin
  if v_s is null then return app.err('session'); end if;
  if jsonb_typeof(p_state) is distinct from 'object' or p_state->>'version' is distinct from '1' or jsonb_typeof(p_state->'player') is distinct from 'object' then return app.err('invalid'); end if;
  if octet_length(p_state::text) > 200000 then return app.err('big'); end if;
  update app.students set state = p_state, rev = rev + 1, state_at = now(), changed_at = now() where id = v_s and rev = p_rev returning rev into v_rev;
  if v_rev is null then return app.student_view(v_s) || app.err('conflict'); end if;
  return jsonb_build_object('ok', true, 'rev', v_rev);
end $$;

-- ---------- สิทธิ์: ผู้ใช้เว็บเรียกได้เฉพาะฟังก์ชันใน public ข้างบน ----------
revoke all on all tables in schema app from public, anon, authenticated;
revoke execute on all functions in schema app from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array['teacher_register(text,text,text)','teacher_login(text,text)','teacher_recover(text,text,text)','teacher_password(text,text,text)','teacher_delete(text,text)',
    'session_end(text)','room_create(text,text)','room_open(text,uuid,boolean)','room_delete(text,uuid)','teacher_sync(text,timestamptz)','student_grade(text,uuid,jsonb,text)',
    'student_reset(text,uuid)','student_delete(text,uuid)','student_join(text,int,text,text,boolean)','student_pull(text)','student_push(text,int,jsonb)'] loop
    execute format('revoke execute on function public.%s from public, authenticated', f);
    execute format('grant execute on function public.%s to anon', f);
  end loop;
end $$;
