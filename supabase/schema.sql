-- Skema Database Supabase (PostgreSQL) untuk CBT TKA SD

create extension if not exists "pgcrypto";

-- 1. Tabel Peserta (Siswa)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  normalized_name text generated always as (lower(regexp_replace(trim(full_name), '\s+', ' ', 'g'))) stored,
  class_room text not null,
  password_hash text not null,
  active_session_token text,
  created_at timestamptz not null default now(),
  constraint students_normalized_name_unique unique (normalized_name)
);

-- 2. Tabel Stimulus (Wacana / Gambar / Tabel)
create table if not exists public.stimuli (
  id uuid primary key default gen_random_uuid(),
  label text not null default 'Bacaan',
  title text not null,
  content text not null,
  image_url text,
  image_width integer,
  image_height integer,
  created_at timestamptz not null default now()
);

-- 3. Tabel Paket Ujian
create table if not exists public.exam_packages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null,
  duration_minutes integer not null default 60,
  shuffle_questions boolean not null default false,
  shuffle_options boolean not null default false,
  show_score_immediately boolean not null default true,
  scoring_config jsonb not null default '{"PG":"binary","PGK":"partial","BS":"partial","MATCHING":"partial"}'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. Tabel Bank Soal (4 Tipe TKA)
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.exam_packages(id) on delete cascade,
  stimulus_id uuid references public.stimuli(id) on delete set null,
  question_number integer not null,
  question_type text not null check (question_type in ('PG', 'PGK', 'BS', 'MATCHING')),
  prompt text not null,
  payload jsonb not null,       -- Opsi A-E, pernyataan B/S, atau premis-respons Menjodohkan
  answer_key jsonb not null,    -- "B", ["A","C"], ["B","S","B"], atau {"1":"C","2":"A"}
  weight numeric(6,2) not null default 1.00,
  created_at timestamptz not null default now()
);

-- 5. Tabel Sesi & Token Ujian (Proktor)
create table if not exists public.exam_sessions (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.exam_packages(id) on delete cascade,
  class_room text not null,
  scheduled_start timestamptz not null,
  scheduled_end timestamptz not null,
  active_token varchar(6) not null,
  token_rotation_minutes integer, -- null = manual, 15 atau 30 untuk rotasi otomatis
  token_updated_at timestamptz not null default now(),
  is_active boolean not null default false
);

-- 6. Tabel Pengerjaan Siswa (Live Monitoring Proktor)
create table if not exists public.student_attempts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.exam_sessions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  status text not null default 'Belum Login' check (status in ('Belum Login', 'Sedang Mengerjakan', 'Terkunci', 'Selesai')),
  started_at timestamptz,
  submitted_at timestamptz,
  active_question_number integer,
  answered_count integer not null default 0,
  violation_count integer not null default 0,
  final_score numeric(5,2),
  is_online boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint unique_student_session unique (session_id, student_id)
);

-- 7. Tabel Jawaban Tersimpan (Auto-save)
create table if not exists public.student_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.student_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  answer_value jsonb,
  is_flagged boolean not null default false,
  is_correct boolean,
  earned_score numeric(6,2) default 0,
  updated_at timestamptz not null default now(),
  constraint unique_attempt_question unique (attempt_id, question_id)
);

-- Aktifkan Realtime untuk tabel monitoring proktor & token
alter publication supabase_realtime add table public.student_attempts;
alter publication supabase_realtime add table public.exam_sessions;
