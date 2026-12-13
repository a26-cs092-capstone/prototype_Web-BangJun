create table if not exists app_login_attempts (
  id bigserial primary key,
  ip text,
  username text,
  success boolean not null default false,
  attempted_at timestamptz not null default now()
);
create index if not exists idx_login_attempts_time on app_login_attempts (attempted_at);
