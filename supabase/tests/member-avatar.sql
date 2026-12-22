begin;
do $$
declare
  first_owner uuid := gen_random_uuid();
  second_owner uuid := gen_random_uuid();
  member uuid := gen_random_uuid();
  avatar uuid := gen_random_uuid();
  changed integer;
begin
  insert into auth.users (id) values (first_owner), (second_owner);
  insert into public.account_members (id, owner_id, name) values (member, first_owner, '사진 권한 테스트');

  perform set_config('request.jwt.claim.sub', first_owner::text, true);
  set local role authenticated;
  insert into storage.objects (bucket_id, name) values ('avatars', first_owner || '/' || member || '/' || avatar);
  update public.account_members set avatar_id = avatar where id = member;
  if not exists (select 1 from public.account_members where id = member and avatar_id = avatar) then
    raise exception '본인 사진 저장 실패';
  end if;

  perform set_config('request.jwt.claim.sub', second_owner::text, true);
  if exists (select 1 from storage.objects where bucket_id = 'avatars') then
    raise exception '다른 계정의 사진 노출';
  end if;
  update public.account_members set avatar_id = null where id = member;
  get diagnostics changed = row_count;
  if changed <> 0 then
    raise exception '다른 계정의 사진 변경 허용';
  end if;
  begin
    insert into storage.objects (bucket_id, name) values ('avatars', first_owner || '/' || member || '/forged');
    raise exception '다른 계정 폴더에 사진 저장 허용';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;
