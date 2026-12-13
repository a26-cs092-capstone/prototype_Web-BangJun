alter table app_users add column if not exists role text not null default 'staff';
alter table app_users drop constraint if exists app_users_role_check;
alter table app_users add constraint app_users_role_check check (role in ('admin', 'staff'));
update app_users set role = 'admin' where username = 'admin';
