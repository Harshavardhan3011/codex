begin;

create table public.codexa_admission_domains (
  code text primary key check (code in ('fse','aia','cse','dia','cde')),
  visible boolean not null default true,
  enabled boolean not null default false,
  questions jsonb not null default '{}' check (jsonb_typeof(questions) = 'object'),
  details jsonb not null default '{}' check (jsonb_typeof(details) = 'object')
);
insert into public.codexa_admission_domains(code) values ('fse'),('aia'),('cse'),('dia'),('cde');
create table public.codexa_admission_batches (
  id uuid primary key default gen_random_uuid(),
  domain_code text not null references public.codexa_admission_domains(code),
  name text not null check (length(name) between 1 and 100),
  opens_at timestamptz not null,
  closes_at timestamptz not null check (closes_at > opens_at),
  starts_at timestamptz,
  ends_at timestamptz check (ends_at is null or starts_at is null or ends_at > starts_at),
  enabled boolean not null default false,
  seats integer not null check (seats > 0),
  fee_minor integer not null check (fee_minor >= 0),
  mentor text,
  details jsonb not null default '{}' check (jsonb_typeof(details) = 'object'),
  required_documents text[] not null default array['resume']::text[] check (
    required_documents <@ array['resume','college-id','certificate','portfolio']::text[]
    and 'resume' = any(required_documents)
  )
);
create index codexa_batches_domain on public.codexa_admission_batches(domain_code, opens_at);
create table public.codexa_admission_settings (
  singleton boolean primary key default true check (singleton),
  accepting boolean not null default false,
  announcement text not null default ''
);
insert into public.codexa_admission_settings(singleton) values (true);

create table public.codexa_email_challenges (
  email text primary key,
  digest text not null,
  requested_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '15 minutes')
);
create table public.codexa_request_limits (
  bucket text primary key,
  hits integer not null default 1,
  resets_at timestamptz not null
);
create table public.codexa_admission_admins (
  user_id uuid primary key,
  role text not null check (role in ('owner','admissions','reviewer')),
  enabled boolean not null default true
);
create table public.codexa_applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  batch_id uuid not null references public.codexa_admission_batches(id),
  email text not null check (email = lower(btrim(email))),
  responses jsonb not null check (jsonb_typeof(responses) = 'object'),
  document_paths jsonb not null check (jsonb_typeof(document_paths) = 'object'),
  verification_digest text not null unique,
  policy_version text not null,
  fee_minor integer not null check (fee_minor >= 0),
  stage integer not null default 2 check (stage between 1 and 8),
  status text not null default 'submitted' check (status in ('submitted','under_review','correction_required','waitlisted','rejected','selected','complete')),
  revision integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (batch_id,email)
);
create index codexa_application_queue on public.codexa_applications(created_at desc, id);
create table public.codexa_admission_audit (
  id uuid primary key default gen_random_uuid(),
  actor uuid not null references public.codexa_admission_admins(user_id),
  application_id uuid references public.codexa_applications(id),
  action text not null,
  metadata jsonb not null,
  created_at timestamptz not null default now()
);
create index codexa_audit_app on public.codexa_admission_audit(application_id, created_at desc);
create table public.codexa_mail_outbox (
  application_id uuid primary key references public.codexa_applications(id),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array[
    'codexa_admission_domains','codexa_admission_batches','codexa_admission_settings',
    'codexa_email_challenges','codexa_request_limits','codexa_admission_admins',
    'codexa_applications','codexa_admission_audit','codexa_mail_outbox'
  ] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from public, anon, authenticated',t);
    execute format('grant select, insert, update, delete on table public.%I to service_role',t);
  end loop;
end;
$$;

create function public.codexa_limit(p_bucket text, p_max integer, p_window integer)
returns boolean language sql security invoker set search_path = '' as $$
  insert into public.codexa_request_limits as existing(bucket,resets_at)
  values(p_bucket, now() + make_interval(secs => p_window))
  on conflict (bucket) do update set
    hits = case when existing.resets_at <= now() then 1 else least(existing.hits + 1,p_max + 1) end,
    resets_at = case when existing.resets_at <= now() then excluded.resets_at else existing.resets_at end
  returning hits <= p_max
$$;

create function public.codexa_issue_email_challenge(p_email text, p_digest text)
returns boolean language sql security invoker set search_path = '' as $$
  with written as (
    insert into public.codexa_email_challenges as existing(email,digest)
    values(p_email,p_digest)
    on conflict (email) do update set digest = excluded.digest,
      requested_at = excluded.requested_at, expires_at = excluded.expires_at
    where existing.requested_at <= now() - interval '60 seconds'
    returning email
  ) select exists(select 1 from written)
$$;

create function public.codexa_submit_application(
  p_domain text, p_batch uuid, p_email text, p_digest text, p_reference text,
  p_responses jsonb, p_documents jsonb, p_fee integer, p_policy text
)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_batch public.codexa_admission_batches%rowtype;
  v_challenge public.codexa_email_challenges%rowtype;
  v_app public.codexa_applications%rowtype;
begin
  select * into v_challenge from public.codexa_email_challenges where email=p_email for update;
  select * into v_app from public.codexa_applications
    where verification_digest=p_digest and email=p_email and batch_id=p_batch;
  if found then
    return jsonb_build_object('id',v_app.id,'reference',v_app.reference,'replayed',true);
  end if;
  if v_challenge.digest is distinct from p_digest or v_challenge.expires_at <= now() then
    raise exception 'invalid_verification';
  end if;
  select * into v_batch from public.codexa_admission_batches where id=p_batch and domain_code=p_domain for update;
  if not found or not v_batch.enabled or v_batch.opens_at > now() or v_batch.closes_at <= now()
    or v_batch.fee_minor <> p_fee
    or not exists(select 1 from public.codexa_admission_settings where accepting)
    or not exists(select 1 from public.codexa_admission_domains where code=p_domain and enabled and visible) then
    raise exception 'admission_closed';
  end if;
  if exists(select 1 from public.codexa_applications where batch_id=p_batch and email=p_email) then
    raise exception 'duplicate_application';
  end if;
  if (select count(*) from public.codexa_applications where batch_id=p_batch and status <> 'rejected') >= v_batch.seats then
    raise exception 'admission_closed';
  end if;
  if not (p_documents ?& v_batch.required_documents) then raise exception 'admission_closed'; end if;

  insert into public.codexa_applications(reference,batch_id,email,responses,document_paths,verification_digest,policy_version,fee_minor)
    values(p_reference,p_batch,p_email,p_responses,p_documents,p_digest,p_policy,p_fee) returning * into v_app;
  insert into public.codexa_mail_outbox(application_id) values(v_app.id);
  update public.codexa_email_challenges set expires_at=now() where email=p_email;
  return jsonb_build_object('id',v_app.id,'reference',v_app.reference,'replayed',false);
end;
$$;

create function public.codexa_review_application(
  p_actor uuid, p_reference text, p_revision integer, p_stage integer, p_status text
)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_app public.codexa_applications%rowtype;
  v_previous record;
  v_role text;
begin
  select role into v_role from public.codexa_admission_admins where user_id=p_actor and enabled;
  if v_role is null then raise exception 'forbidden'; end if;
  select * into v_app from public.codexa_applications where reference=p_reference for update;
  if not found then raise exception 'not_found'; end if;
  if v_app.revision <> p_revision then raise exception 'stale_revision'; end if;
  if v_app.status in ('rejected','complete') or p_stage not between 2 and 7 or p_stage < v_app.stage
    or p_stage > v_app.stage + 1 or p_status not in ('under_review','correction_required','waitlisted','rejected','selected')
    or (p_status = 'selected' and (p_stage <> 7 or v_app.stage < 6 or v_role = 'reviewer'))
    or (p_stage = 7 and p_status <> 'selected') or v_app.status = 'selected'
    or (p_stage > v_app.stage and p_status not in ('under_review','selected')) then
    raise exception 'invalid_transition';
  end if;
  select v_app.stage as stage, v_app.status as status into v_previous;
  update public.codexa_applications set stage=p_stage,status=p_status,revision=revision+1,updated_at=now() where id=v_app.id returning * into v_app;
  insert into public.codexa_admission_audit(actor,application_id,action,metadata)
    values(p_actor,v_app.id,'review',jsonb_build_object('from',to_jsonb(v_previous),'to',jsonb_build_object('stage',p_stage,'status',p_status)));
  return jsonb_build_object('reference',v_app.reference,'stage',v_app.stage,'status',v_app.status,'revision',v_app.revision);
end;
$$;

revoke execute on function public.codexa_limit(text,integer,integer),
  public.codexa_issue_email_challenge(text,text),
  public.codexa_submit_application(text,uuid,text,text,text,jsonb,jsonb,integer,text),
  public.codexa_review_application(uuid,text,integer,integer,text)
  from public,anon,authenticated;
grant execute on function public.codexa_limit(text,integer,integer),
  public.codexa_issue_email_challenge(text,text),
  public.codexa_submit_application(text,uuid,text,text,text,jsonb,jsonb,integer,text),
  public.codexa_review_application(uuid,text,integer,integer,text)
  to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('codexa-application-documents','codexa-application-documents',false,3670016,array['application/pdf']);

commit;
