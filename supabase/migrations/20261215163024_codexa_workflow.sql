begin;

alter table public.codexa_admission_domains alter column questions set default '[]'::jsonb;
alter table public.codexa_admission_domains drop constraint codexa_admission_domains_questions_check;
update public.codexa_admission_domains set questions='[]' where questions='{}';
alter table public.codexa_admission_domains add check (jsonb_typeof(questions)='array');

create function public.codexa_configure_admissions(p_actor uuid,p_kind text,p_data jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_id uuid; v_domain text; v_result jsonb;
begin
  if not exists(select 1 from public.codexa_admission_admins where user_id=p_actor and enabled and role in ('owner','admissions')) then raise exception 'forbidden'; end if;
  v_domain := p_data->>'domain_code';
  if p_kind='global' then
    update public.codexa_admission_settings set accepting=(p_data->>'accepting')::boolean,announcement=p_data->>'announcement' where singleton;
    v_result := jsonb_build_object('scope','global');
  elsif p_kind='domain' then
    update public.codexa_admission_domains set visible=(p_data->>'visible')::boolean,enabled=(p_data->>'enabled')::boolean,questions=p_data->'questions' where code=v_domain;
    if not found then raise exception 'not_found'; end if;
    v_result := jsonb_build_object('domain',v_domain);
  elsif p_kind='batch' then
    v_id := coalesce((p_data->>'id')::uuid,gen_random_uuid());
    insert into public.codexa_admission_batches(id,domain_code,name,opens_at,closes_at,starts_at,ends_at,enabled,seats,fee_minor,mentor,required_documents,details)
    values(v_id,v_domain,p_data->>'name',(p_data->>'opens_at')::timestamptz,(p_data->>'closes_at')::timestamptz,
      (p_data->>'starts_at')::timestamptz,(p_data->>'ends_at')::timestamptz,(p_data->>'enabled')::boolean,
      (p_data->>'seats')::integer,(p_data->>'fee_minor')::integer,p_data->>'mentor',
      array(select jsonb_array_elements_text(p_data->'required_documents')),coalesce(p_data->'details','{}'::jsonb))
    on conflict(id) do update set name=excluded.name, opens_at=excluded.opens_at,closes_at=excluded.closes_at,
      starts_at=excluded.starts_at,ends_at=excluded.ends_at,enabled=excluded.enabled,seats=excluded.seats,fee_minor=excluded.fee_minor,
      mentor=excluded.mentor,required_documents=excluded.required_documents,details=excluded.details
    where codexa_admission_batches.domain_code=excluded.domain_code;
    if not found then raise exception 'invalid_transition'; end if;
    v_result := jsonb_build_object('batch_id',v_id);
  else raise exception 'invalid_transition';
  end if;
  insert into public.codexa_admission_audit(actor,action,metadata) values(p_actor,'configure:'||p_kind,v_result);
  return v_result;
end;
$$;
revoke execute on function public.codexa_configure_admissions(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.codexa_configure_admissions(uuid,text,jsonb) to service_role;

create table public.codexa_applicant_accounts (
  application_id uuid primary key references public.codexa_applications(id),
  user_id uuid not null,
  enabled boolean not null default true,
  provisioned_at timestamptz not null default now()
);
create index codexa_applicant_user on public.codexa_applicant_accounts(user_id);
create table public.codexa_assessment_questions (
  id uuid primary key default gen_random_uuid(),
  domain_code text not null references public.codexa_admission_domains(code),
  prompt text not null,
  kind text not null check(kind in ('mcq','written','scenario','coding','aptitude')),
  public_options jsonb not null default '[]' check(jsonb_typeof(public_options)='array'),
  answer_key jsonb,
  points integer not null check(points > 0),
  active boolean not null default false
);
create index codexa_question_bank on public.codexa_assessment_questions(domain_code) where active;
create table public.codexa_assessment_schedules (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.codexa_admission_batches(id),
  opens_at timestamptz not null,
  closes_at timestamptz not null check(closes_at > opens_at),
  minutes integer not null check(minutes between 1 and 240),
  attempt_limit integer not null check(attempt_limit between 1 and 10),
  pass_points integer not null check(pass_points >= 0),
  question_count integer not null check(question_count between 1 and 100)
);
create table public.codexa_assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null references public.codexa_assessment_schedules(id),
  application_id uuid not null references public.codexa_applications(id),
  attempt_number integer not null,
  question_snapshot jsonb not null,
  answers jsonb not null default '{}',
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  automatic_points integer,
  manual_points integer,
  published_at timestamptz,
  unique(schedule_id,application_id,attempt_number)
);
create table public.codexa_interviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.codexa_applications(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null check(ends_at > starts_at),
  meeting_url text not null,
  interviewer uuid references public.codexa_admission_admins(user_id),
  status text not null check(status in ('scheduled','completed','cancelled')),
  private_notes text,
  public_result text
);
create index codexa_interviews_app on public.codexa_interviews(application_id, starts_at);
create table public.codexa_payment_orders (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.codexa_applications(id),
  provider_order_id text unique,
  transaction_id text unique,
  amount_minor integer not null check(amount_minor >= 0),
  currency text not null default 'INR' check(currency='INR'),
  status text not null default 'created' check(status in ('created','pending','verified','failed','refunded','waived')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index codexa_one_active_order on public.codexa_payment_orders(application_id) where status in ('created','pending','verified','waived');
create table public.codexa_offer_letters (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.codexa_applications(id),
  verification_hash text not null unique,
  intern_reference text not null unique,
  private_pdf_path text,
  approved_by uuid not null references public.codexa_admission_admins(user_id),
  issued_at timestamptz not null default now(),
  decision text check(decision in ('accepted','declined')),
  decided_at timestamptz
);
create table public.codexa_intern_access (
  application_id uuid primary key references public.codexa_applications(id),
  intern_reference text not null unique,
  portal_user_id text unique,
  activated_at timestamptz
);
create table public.codexa_workflow_notifications (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.codexa_applications(id),
  event_key text not null,
  public_message text not null,
  created_at timestamptz not null default now(),
  unique(application_id,event_key)
);

do $$
declare t text;
begin
  foreach t in array array['codexa_applicant_accounts','codexa_assessment_questions','codexa_assessment_schedules',
    'codexa_assessment_attempts','codexa_interviews','codexa_payment_orders','codexa_offer_letters','codexa_intern_access','codexa_workflow_notifications'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from public,anon,authenticated',t);
    execute format('grant select,insert,update,delete on table public.%I to service_role',t);
  end loop;
end;
$$;

create function public.codexa_create_payment_order(p_application uuid)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_app public.codexa_applications%rowtype; v_id uuid;
begin
  select * into v_app from public.codexa_applications where id=p_application for update;
  if not found or v_app.status <> 'selected' or v_app.stage <> 7 then raise exception 'invalid_transition'; end if;
  select id into v_id from public.codexa_payment_orders where application_id=p_application and status in ('created','pending','verified','waived');
  if found then return v_id; end if;
  insert into public.codexa_payment_orders(application_id,amount_minor) values(p_application,v_app.fee_minor) returning id into v_id;
  return v_id;
end;
$$;
revoke execute on function public.codexa_create_payment_order(uuid) from public,anon,authenticated;
grant execute on function public.codexa_create_payment_order(uuid) to service_role;

create function public.codexa_open_batches(p_domain text)
returns table(id uuid,name text,domain_code text,fee_minor integer,closes_at timestamptz,required_documents text[],seats_remaining bigint)
language sql stable security invoker set search_path = '' as $$
  select b.id,b.name,b.domain_code,b.fee_minor,b.closes_at,b.required_documents,b.seats - occupancy.total
  from public.codexa_admission_batches b
  cross join lateral (select count(*) as total from public.codexa_applications a where a.batch_id=b.id and a.status <> 'rejected') occupancy
  where b.domain_code=p_domain and b.enabled and now()>=b.opens_at and now()<b.closes_at and b.seats > occupancy.total
  order by b.closes_at,b.id limit 50
$$;
revoke execute on function public.codexa_open_batches(text) from public,anon,authenticated;
grant execute on function public.codexa_open_batches(text) to service_role;

create function public.codexa_link_applicant_account(p_actor uuid,p_reference text,p_user uuid,p_email text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_app public.codexa_applications%rowtype;
begin
  if not exists(select 1 from public.codexa_admission_admins where user_id=p_actor and enabled and role in ('owner','admissions')) then raise exception 'forbidden'; end if;
  select * into v_app from public.codexa_applications where reference=p_reference for update;
  if not found then raise exception 'not_found'; end if;
  if lower(btrim(p_email)) <> v_app.email or v_app.status='rejected' then raise exception 'invalid_transition'; end if;
  insert into public.codexa_applicant_accounts(application_id,user_id) values(v_app.id,p_user)
    on conflict(application_id) do update set enabled=true where codexa_applicant_accounts.user_id=excluded.user_id;
  if not found then raise exception 'invalid_transition'; end if;
  insert into public.codexa_admission_audit(actor,application_id,action,metadata)
    values(p_actor,v_app.id,'account:linked',jsonb_build_object('user_id',p_user));
  return jsonb_build_object('reference',v_app.reference,'linked',true);
end;
$$;

create function public.codexa_applicant_workspace(p_user uuid,p_reference text)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object(
    'application',jsonb_build_object('reference',a.reference,'email',a.email,'responses',a.responses,'stage',a.stage,'status',a.status,'updated_at',a.updated_at,
      'documents',coalesce((select jsonb_agg(k) from jsonb_object_keys(a.document_paths) k),'[]')),
    'batch',jsonb_build_object('id',b.id,'name',b.name,'domain_code',b.domain_code,'starts_at',b.starts_at,'ends_at',b.ends_at,'mentor',b.mentor,'details',b.details),
    'assessments',coalesce((select jsonb_agg(jsonb_build_object('schedule_id',x.id,'opens_at',x.opens_at,'closes_at',x.closes_at,'minutes',x.minutes))
      from public.codexa_assessment_schedules x where x.batch_id=b.id and a.stage=5 and a.status='under_review'),'[]'),
    'results',coalesce((select jsonb_agg(jsonb_build_object('attempt_id',x.id,'automatic_points',x.automatic_points,'manual_points',x.manual_points,'published_at',x.published_at))
      from public.codexa_assessment_attempts x where x.application_id=a.id and x.published_at is not null),'[]'),
    'interviews',coalesce((select jsonb_agg(jsonb_build_object('starts_at',x.starts_at,'ends_at',x.ends_at,'meeting_url',case when x.status='scheduled' then x.meeting_url end,'status',x.status,'public_result',x.public_result))
      from public.codexa_interviews x where x.application_id=a.id),'[]'),
    'payments',coalesce((select jsonb_agg(jsonb_build_object('amount_minor',x.amount_minor,'currency',x.currency,'status',x.status,'verified_at',x.verified_at))
      from public.codexa_payment_orders x where x.application_id=a.id),'[]'),
    'offer',(select jsonb_build_object('issued_at',x.issued_at,'decision',x.decision,'decided_at',x.decided_at)
      from public.codexa_offer_letters x where x.application_id=a.id),
    'onboarding',(select jsonb_build_object('intern_reference',x.intern_reference,'activated_at',x.activated_at)
      from public.codexa_intern_access x where x.application_id=a.id and x.activated_at is not null),
    'notifications',coalesce((select jsonb_agg(jsonb_build_object('message',x.public_message,'created_at',x.created_at) order by x.created_at desc)
      from (select public_message,created_at from public.codexa_workflow_notifications where application_id=a.id order by created_at desc limit 25) x),'[]')
  )
  from public.codexa_applications a
  join public.codexa_applicant_accounts u on u.application_id=a.id and u.user_id=p_user and u.enabled
  join public.codexa_admission_batches b on b.id=a.batch_id
  where a.reference=p_reference
$$;
revoke execute on function public.codexa_link_applicant_account(uuid,text,uuid,text),
  public.codexa_applicant_workspace(uuid,text) from public,anon,authenticated;
grant execute on function public.codexa_link_applicant_account(uuid,text,uuid,text),
  public.codexa_applicant_workspace(uuid,text) to service_role;

create function public.codexa_start_assessment(p_user uuid,p_reference text,p_schedule uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_app public.codexa_applications%rowtype; v_schedule public.codexa_assessment_schedules%rowtype;
  v_attempt public.codexa_assessment_attempts%rowtype; v_questions jsonb; v_count integer;
begin
  select a.* into v_app from public.codexa_applications a join public.codexa_applicant_accounts u
    on u.application_id=a.id and u.user_id=p_user and u.enabled where a.reference=p_reference for update of a;
  if not found then raise exception 'not_found'; end if;
  if v_app.stage<>5 or v_app.status<>'under_review' then raise exception 'invalid_transition'; end if;
  select * into v_schedule from public.codexa_assessment_schedules where id=p_schedule and batch_id=v_app.batch_id;
  if not found or now()<v_schedule.opens_at or now()>=v_schedule.closes_at then raise exception 'invalid_transition'; end if;
  select * into v_attempt from public.codexa_assessment_attempts
    where schedule_id=p_schedule and application_id=v_app.id and submitted_at is null and expires_at>now()
    order by attempt_number desc limit 1;
  if not found then
    select count(*) into v_count from public.codexa_assessment_attempts where schedule_id=p_schedule and application_id=v_app.id;
    if v_count>=v_schedule.attempt_limit then raise exception 'invalid_transition'; end if;
    select jsonb_agg(to_jsonb(q)) into v_questions from (
      select z.id,z.prompt,z.kind,z.public_options,z.answer_key,z.points from public.codexa_assessment_questions z
      join public.codexa_admission_batches b on b.domain_code=z.domain_code where b.id=v_app.batch_id and z.active
      order by random() limit v_schedule.question_count
    ) q;
    if coalesce(jsonb_array_length(v_questions),0)<>v_schedule.question_count then raise exception 'invalid_transition'; end if;
    insert into public.codexa_assessment_attempts(schedule_id,application_id,attempt_number,expires_at,question_snapshot)
      values(p_schedule,v_app.id,v_count+1,least(v_schedule.closes_at,now()+make_interval(mins=>v_schedule.minutes)),v_questions)
      returning * into v_attempt;
  end if;
  return jsonb_build_object('id',v_attempt.id,'expires_at',v_attempt.expires_at,'answers',v_attempt.answers,
    'questions',(select jsonb_agg(q.item-'answer_key' order by q.position) from jsonb_array_elements(v_attempt.question_snapshot) with ordinality q(item,position)));
end;
$$;

create function public.codexa_update_attempt(p_user uuid,p_attempt uuid,p_question text,p_answer text,p_submit boolean)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_attempt public.codexa_assessment_attempts%rowtype; v_points integer;
begin
  select t.* into v_attempt from public.codexa_assessment_attempts t
    join public.codexa_applicant_accounts u on u.application_id=t.application_id and u.user_id=p_user and u.enabled
    where t.id=p_attempt for update of t;
  if not found then raise exception 'not_found'; end if;
  if v_attempt.submitted_at is null and (p_submit or now()>=v_attempt.expires_at) then
    select coalesce(sum((q->>'points')::integer),0) into v_points from jsonb_array_elements(v_attempt.question_snapshot) q
      where q->>'kind' in ('mcq','aptitude') and jsonb_typeof(q->'answer_key')='string'
        and q->'answer_key'=v_attempt.answers->(q->>'id');
    update public.codexa_assessment_attempts set submitted_at=least(now(),expires_at),automatic_points=v_points
      where id=v_attempt.id returning * into v_attempt;
  elsif v_attempt.submitted_at is null then
    if p_answer is null or length(p_answer)>8000 or not exists(
      select 1 from jsonb_array_elements(v_attempt.question_snapshot) q where q->>'id'=p_question
    ) then raise exception 'invalid_transition'; end if;
    update public.codexa_assessment_attempts set answers=jsonb_set(answers,array[p_question],to_jsonb(p_answer))
      where id=v_attempt.id returning * into v_attempt;
  end if;
  return jsonb_build_object('id',v_attempt.id,'submitted_at',v_attempt.submitted_at,'expires_at',v_attempt.expires_at);
end;
$$;
revoke execute on function public.codexa_start_assessment(uuid,text,uuid),
  public.codexa_update_attempt(uuid,uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.codexa_start_assessment(uuid,text,uuid),
  public.codexa_update_attempt(uuid,uuid,text,text,boolean) to service_role;

alter table public.codexa_offer_letters add column issuer_label text not null default '';
create function public.codexa_issue_offer(p_actor uuid,p_reference text,p_verify text,p_intern text,p_issuer text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_app public.codexa_applications%rowtype; v_offer public.codexa_offer_letters%rowtype;
begin
  if not exists(select 1 from public.codexa_admission_admins where user_id=p_actor and role='owner' and enabled) then raise exception 'forbidden'; end if;
  select * into v_app from public.codexa_applications where reference=p_reference for update;
  if not found then raise exception 'not_found'; end if;
  select * into v_offer from public.codexa_offer_letters where application_id=v_app.id;
  if found then return jsonb_build_object('issued_at',v_offer.issued_at,'intern_reference',v_offer.intern_reference); end if;
  if v_app.stage<>7 or v_app.status<>'selected' or not exists(
    select 1 from public.codexa_payment_orders where application_id=v_app.id and status in ('verified','waived') and verified_at is not null
  ) or not exists(select 1 from public.codexa_admission_batches b where b.id=v_app.batch_id and starts_at is not null and ends_at is not null)
  then raise exception 'invalid_transition'; end if;
  insert into public.codexa_offer_letters(application_id,verification_hash,intern_reference,approved_by,issuer_label)
    values(v_app.id,p_verify,p_intern,p_actor,p_issuer) returning * into v_offer;
  update public.codexa_applications set stage=8,revision=revision+1,updated_at=now() where id=v_app.id;
  insert into public.codexa_admission_audit(actor,application_id,action,metadata) values(p_actor,v_app.id,'offer:issued',jsonb_build_object('offer_id',v_offer.id));
  return jsonb_build_object('issued_at',v_offer.issued_at,'intern_reference',v_offer.intern_reference);
end;
$$;

create function public.codexa_offer_decision(p_user uuid,p_reference text,p_decision text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_offer public.codexa_offer_letters%rowtype;
begin
  if p_decision not in ('accepted','declined') then raise exception 'invalid_transition'; end if;
  select o.* into v_offer from public.codexa_offer_letters o
    join public.codexa_applications a on a.id=o.application_id and a.reference=p_reference
    join public.codexa_applicant_accounts u on u.application_id=a.id and u.user_id=p_user and u.enabled
    for update of o;
  if not found then raise exception 'not_found'; end if;
  if v_offer.decision is not null and v_offer.decision<>p_decision then raise exception 'invalid_transition'; end if;
  if v_offer.decision is null then
    update public.codexa_offer_letters set decision=p_decision,decided_at=now() where id=v_offer.id returning * into v_offer;
    if p_decision='accepted' then
      insert into public.codexa_intern_access(application_id,intern_reference) values(v_offer.application_id,v_offer.intern_reference) on conflict do nothing;
    end if;
  end if;
  return jsonb_build_object('decision',v_offer.decision,'decided_at',v_offer.decided_at);
end;
$$;
revoke execute on function public.codexa_issue_offer(uuid,text,text,text,text),
  public.codexa_offer_decision(uuid,text,text) from public,anon,authenticated;
grant execute on function public.codexa_issue_offer(uuid,text,text,text,text),
  public.codexa_offer_decision(uuid,text,text) to service_role;

commit;
