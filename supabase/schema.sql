-- Laskar Badar: satu baris data per akun orang tua (berisi semua profil anak).
-- Jalankan sekali di Supabase: SQL Editor → New query → tempel → Run.

create table if not exists public.families (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.families enable row level security;

-- Setiap akun hanya bisa membaca dan mengubah datanya sendiri.
drop policy if exists "families_select_own" on public.families;
create policy "families_select_own" on public.families
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "families_insert_own" on public.families;
create policy "families_insert_own" on public.families
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "families_update_own" on public.families;
create policy "families_update_own" on public.families
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "families_delete_own" on public.families;
create policy "families_delete_own" on public.families
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Proyek Supabase baru mewajibkan izin tabel ditulis jelas.
grant select, insert, update, delete on public.families to authenticated;
revoke all on public.families from anon;
