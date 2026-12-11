-- ============================================================================
-- lilidaya — admin panel & legal acceptance
-- Run this once in the Supabase Dashboard → SQL Editor.
-- It is idempotent and safe to run multiple times.
-- ============================================================================

-- 1. Columns -----------------------------------------------------------------
alter table public.profiles add column if not exists is_admin boolean not null default false;
alter table public.profiles add column if not exists eula_accepted_at timestamptz;

-- 2. Helpers -----------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

grant execute on function public.is_admin() to authenticated;

-- Bootstrap: the first authenticated user can claim admin while no admin exists.
create or replace function public.claim_admin()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_exists boolean;
begin
  if v_uid is null then
    return false;
  end if;

  select exists(select 1 from public.profiles where is_admin = true) into v_exists;
  if v_exists then
    return false;
  end if;

  update public.profiles set is_admin = true where id = v_uid;
  return true;
end;
$$;

grant execute on function public.claim_admin() to authenticated;

-- Admin-only helpers ----------------------------------------------------------
create or replace function public.admin_set_admin(p_target uuid, p_value boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;
  if p_target = auth.uid() then
    raise exception 'You cannot change your own admin flag';
  end if;

  update public.profiles set is_admin = p_value where id = p_target;
  return true;
end;
$$;

grant execute on function public.admin_set_admin(uuid, boolean) to authenticated;

create or replace function public.admin_delete_user(p_target uuid)
returns boolean
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;
  if p_target = auth.uid() then
    raise exception 'You cannot delete your own admin account from the panel';
  end if;

  delete from public.journal_media where journal_entry_id in (select id from public.journal_entries where user_id = p_target);
  delete from public.memory_blocks where journal_entry_id in (select id from public.journal_entries where user_id = p_target);
  delete from public.journal_entries where user_id = p_target;
  delete from public.tags where user_id = p_target;
  delete from public.people where user_id = p_target;
  delete from public.album_entries where album_id in (select id from public.albums where user_id = p_target);
  delete from public.albums where user_id = p_target;
  delete from public.streaks where user_id = p_target;
  delete from public.capsules where user_id = p_target;
  delete from public.notifications where user_id = p_target;
  delete from public.user_settings where user_id = p_target;
  delete from public.friend_requests where sender_id = p_target or recipient_id = p_target;
  delete from public.friendships where user_a = p_target or user_b = p_target;
  delete from public.push_tokens where user_id = p_target;
  delete from public.profiles where id = p_target;

  delete from storage.objects where bucket_id = 'journal-media' and (owner = p_target or name like p_target::text || '/%');

  delete from auth.users where id = p_target;
  return true;
end;
$$;

grant execute on function public.admin_delete_user(uuid) to authenticated;

-- 3. Protect the admin flag from self-promotion -------------------------------
create or replace function public.protect_is_admin_flag()
returns trigger
language plpgsql
as $$
begin
  if new.is_admin is distinct from old.is_admin and current_user = 'authenticated' then
    raise exception 'is_admin can only be changed by an administrator or server function';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_is_admin_flag on public.profiles;
create trigger protect_is_admin_flag
  before update on public.profiles
  for each row execute function public.protect_is_admin_flag();

-- 4. Admin read / moderation policies ----------------------------------------
-- profiles
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles" on public.profiles
  for select using (public.is_admin());

drop policy if exists "Admins can update all profiles" on public.profiles;
create policy "Admins can update all profiles" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- journal entries
drop policy if exists "Admins can view all entries" on public.journal_entries;
create policy "Admins can view all entries" on public.journal_entries
  for select using (public.is_admin());

drop policy if exists "Admins can delete entries" on public.journal_entries;
create policy "Admins can delete entries" on public.journal_entries
  for delete using (public.is_admin());

-- journal media
drop policy if exists "Admins can view all media" on public.journal_media;
create policy "Admins can view all media" on public.journal_media
  for select using (public.is_admin());

drop policy if exists "Admins can delete media" on public.journal_media;
create policy "Admins can delete media" on public.journal_media
  for delete using (public.is_admin());

-- memory blocks
drop policy if exists "Admins can view all blocks" on public.memory_blocks;
create policy "Admins can view all blocks" on public.memory_blocks
  for select using (public.is_admin());

drop policy if exists "Admins can delete blocks" on public.memory_blocks;
create policy "Admins can delete blocks" on public.memory_blocks
  for delete using (public.is_admin());

-- tags / people
drop policy if exists "Admins can view all tags" on public.tags;
create policy "Admins can view all tags" on public.tags
  for select using (public.is_admin());

drop policy if exists "Admins can delete tags" on public.tags;
create policy "Admins can delete tags" on public.tags
  for delete using (public.is_admin());

drop policy if exists "Admins can view all people" on public.people;
create policy "Admins can view all people" on public.people
  for select using (public.is_admin());

drop policy if exists "Admins can delete people" on public.people;
create policy "Admins can delete people" on public.people
  for delete using (public.is_admin());

-- albums / album entries
drop policy if exists "Admins can view all albums" on public.albums;
create policy "Admins can view all albums" on public.albums
  for select using (public.is_admin());

drop policy if exists "Admins can delete albums" on public.albums;
create policy "Admins can delete albums" on public.albums
  for delete using (public.is_admin());

drop policy if exists "Admins can view all album entries" on public.album_entries;
create policy "Admins can view all album entries" on public.album_entries
  for select using (public.is_admin());

drop policy if exists "Admins can delete album entries" on public.album_entries;
create policy "Admins can delete album entries" on public.album_entries
  for delete using (public.is_admin());

-- capsules
drop policy if exists "Admins can view all capsules" on public.capsules;
create policy "Admins can view all capsules" on public.capsules
  for select using (public.is_admin());

drop policy if exists "Admins can delete capsules" on public.capsules;
create policy "Admins can delete capsules" on public.capsules
  for delete using (public.is_admin());

-- friends / requests
drop policy if exists "Admins can view all friend requests" on public.friend_requests;
create policy "Admins can view all friend requests" on public.friend_requests
  for select using (public.is_admin());

drop policy if exists "Admins can view all friendships" on public.friendships;
create policy "Admins can view all friendships" on public.friendships
  for select using (public.is_admin());

-- notifications
drop policy if exists "Admins can view all notifications" on public.notifications;
create policy "Admins can view all notifications" on public.notifications
  for select using (public.is_admin());

drop policy if exists "Admins can send notifications" on public.notifications;
create policy "Admins can send notifications" on public.notifications
  for insert with check (public.is_admin());

-- user settings
drop policy if exists "Admins can view all settings" on public.user_settings;
create policy "Admins can view all settings" on public.user_settings
  for select using (public.is_admin());

-- streaks
drop policy if exists "Admins can view all streaks" on public.streaks;
create policy "Admins can view all streaks" on public.streaks
  for select using (public.is_admin());
