-- Private-first SegueCarbonCredits schema. Apply with Supabase SQL editor or CLI.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 role text not null default 'project_owner' check(role in ('project_owner','super_admin','admin','relationship_manager','technical_reviewer','content_editor')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.land_assessments (
 id uuid primary key default gen_random_uuid(),
 reference_number text not null unique default ('SCC-'||upper(substr(encode(extensions.gen_random_bytes(8),'hex'),1,10))),
 owner_id uuid references auth.users(id) on delete set null,
 applicant jsonb not null,
 status text not null default 'Submitted' check(status in ('Submitted','Under Initial Review','Information Required','Preliminary Screening Completed','Feasibility Assessment','Partner Evaluation','Documentation in Progress','Validation / Registration Coordination','Monitoring','Verification','Credits Issued','Buyer Matchmaking','Commercial Discussion','Completed','Rejected / Not Eligible')),
 credit_evidence_reference text check(credit_evidence_reference is null or char_length(credit_evidence_reference)<=500),
 check(status<>'Credits Issued' or credit_evidence_reference is not null),
 assigned_to uuid references auth.users(id) on delete set null,
 consent_at timestamptz not null default now(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), deleted_at timestamptz
);
create index if not exists land_assessments_owner_created_idx on public.land_assessments(owner_id,created_at desc) where deleted_at is null;
create index if not exists land_assessments_status_created_idx on public.land_assessments(status,created_at desc) where deleted_at is null;
create index if not exists land_assessments_applicant_gin_idx on public.land_assessments using gin(applicant);
create table if not exists public.project_status_history (
 id uuid primary key default gen_random_uuid(), assessment_id uuid not null references public.land_assessments(id) on delete cascade,
 changed_by uuid references auth.users(id) on delete set null, previous_status text, new_status text not null, note text, created_at timestamptz not null default now()
);
create index if not exists status_history_assessment_idx on public.project_status_history(assessment_id,created_at desc);
create table if not exists public.project_notes (
 id uuid primary key default gen_random_uuid(), assessment_id uuid not null references public.land_assessments(id) on delete cascade,
 author_id uuid references auth.users(id) on delete set null, note text not null check(char_length(note)<=4000),
 owner_visible boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.project_documents (
 id uuid primary key default gen_random_uuid(), assessment_id uuid not null references public.land_assessments(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade, storage_path text not null unique,
 original_name text not null check(char_length(original_name)<=240),
 mime_type text not null check(mime_type in ('application/pdf','image/jpeg','image/png')),
 size_bytes bigint not null check(size_bytes between 1 and 10485760), created_at timestamptz not null default now()
);
create index if not exists project_documents_assessment_idx on public.project_documents(assessment_id,created_at desc);
create table if not exists public.contact_messages (
 id uuid primary key default gen_random_uuid(),
 reference_number text not null unique default ('SCC-MSG-'||upper(substr(encode(extensions.gen_random_bytes(8),'hex'),1,10))),
 owner_id uuid references auth.users(id) on delete set null, message jsonb not null, consent_at timestamptz not null default now(),
 created_at timestamptz not null default now(), deleted_at timestamptz
);
create table if not exists public.buyers (
 id uuid primary key default gen_random_uuid(), organization_name text not null, category text not null,
 verified boolean not null default false, contact_details jsonb not null default '{}'::jsonb, requirements jsonb not null default '{}'::jsonb,
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), deleted_at timestamptz
);
create table if not exists public.buyer_inquiries (
 id uuid primary key default gen_random_uuid(), buyer_id uuid references public.buyers(id) on delete set null,
 owner_id uuid references auth.users(id) on delete set null, inquiry jsonb not null,
 status text not null default 'New' check(status in ('New','Reviewing','Qualified','Matched','Declined','Closed')),
 consent_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create table if not exists public.project_buyer_matches (
 id uuid primary key default gen_random_uuid(), assessment_id uuid not null references public.land_assessments(id) on delete cascade,
 buyer_id uuid not null references public.buyers(id) on delete cascade,
 status text not null default 'Potential' check(status in ('Potential','Introduced','Due Diligence','Negotiation','Contracted','Declined','Closed')),
 owner_consent_at timestamptz, notes text, created_at timestamptz not null default now(), unique(assessment_id,buyer_id)
);
create table if not exists public.rate_limits (
 key text primary key, window_started_at timestamptz not null default now(), request_count integer not null default 0, updated_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
 id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id) on delete set null,
 action text not null, table_name text not null, record_id uuid, details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index if not exists audit_logs_created_idx on public.audit_logs(created_at desc);
create table if not exists public.articles (
 id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, summary text not null,
 body jsonb not null default '[]'::jsonb, status text not null default 'draft' check(status in ('draft','published','archived')),
 published_at timestamptz, author_id uuid references auth.users(id) on delete set null, updated_at timestamptz not null default now()
);
create table if not exists public.faqs (
 id uuid primary key default gen_random_uuid(), question text not null, answer text not null, category text not null default 'general',
 sort_order integer not null default 0, published boolean not null default false, updated_at timestamptz not null default now()
);
create table if not exists public.methodology_references (
 id uuid primary key default gen_random_uuid(), programme text not null, methodology_code text, title text not null, sector text not null,
 source_url text not null, source_reviewed_at date not null, active boolean not null default true, updated_at timestamptz not null default now(), unique(programme,methodology_code)
);
create table if not exists public.market_price_assumptions (
 id uuid primary key default gen_random_uuid(), programme text not null, credit_type text not null, currency text not null default 'INR',
 amount numeric(14,2) not null check(amount>=0), unit text not null default 'per credit', source_url text not null,
 observed_at date not null, expires_at date, created_by uuid references auth.users(id) on delete set null
);
create table if not exists public.assessment_scenarios (
 id uuid primary key default gen_random_uuid(), assessment_id uuid not null references public.land_assessments(id) on delete cascade,
 quantity numeric(14,3), assumed_price_inr numeric(14,2), estimated_costs_inr numeric(14,2), assumptions jsonb not null default '{}'::jsonb,
 created_by uuid references auth.users(id) on delete set null, created_at timestamptz not null default now()
);
create table if not exists public.notifications (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 assessment_id uuid references public.land_assessments(id) on delete cascade, kind text not null, title text not null, message text not null,
 read_at timestamptz, created_at timestamptz not null default now()
);

create or replace function public.current_user_role() returns text language sql stable security definer set search_path='' as $$
 select role from public.profiles where id=(select auth.uid());
$$;
create or replace function public.has_operations_role() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(public.current_user_role() in ('super_admin','admin','relationship_manager','technical_reviewer'),false);
$$;
create or replace function public.has_admin_role() returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(public.current_user_role() in ('super_admin','admin'),false);
$$;
create or replace function public.create_profile_for_new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,display_name,role) values(new.id,nullif(new.raw_user_meta_data->>'display_name',''),'project_owner') on conflict(id) do nothing;
 return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users for each row execute function public.create_profile_for_new_user();
create or replace function public.protect_profile_roles() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.role is distinct from old.role and (select auth.uid()) is not null and coalesce(public.current_user_role(),'')<>'super_admin' then
  raise exception 'Only a super admin can assign staff roles.' using errcode='42501';
 end if;
 return new;
end;
$$;
drop trigger if exists protect_profile_roles_before_update on public.profiles;
create trigger protect_profile_roles_before_update before update of role on public.profiles for each row execute function public.protect_profile_roles();
create or replace function public.track_assessment_status() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
  insert into public.project_status_history(assessment_id,changed_by,new_status) values(new.id,(select auth.uid()),new.status);
 elsif old.status is distinct from new.status then
  new.updated_at=now();
  insert into public.project_status_history(assessment_id,changed_by,previous_status,new_status) values(new.id,(select auth.uid()),old.status,new.status);
  insert into public.audit_logs(actor_id,action,table_name,record_id,details) values((select auth.uid()),'status_changed','land_assessments',new.id,jsonb_build_object('from',old.status,'to',new.status));
 end if;
 return new;
end;
$$;
drop trigger if exists on_assessment_status_change on public.land_assessments;
create trigger on_assessment_status_change after insert or update of status on public.land_assessments for each row execute function public.track_assessment_status();

-- Public endpoints use only these database-validated functions. Raw IP addresses are never stored.
create or replace function public.take_public_rate_limit(p_ip_hash text,p_kind text,p_limit integer) returns void
language plpgsql security definer set search_path='' as $$
declare rec public.rate_limits%rowtype; k text;
begin
 k=p_kind||':'||p_ip_hash;
 insert into public.rate_limits(key,window_started_at,request_count) values(k,now(),1) on conflict(key) do nothing;
 select * into rec from public.rate_limits where key=k for update;
 if rec.window_started_at<now()-interval '1 hour' then
  update public.rate_limits set window_started_at=now(),request_count=1,updated_at=now() where key=k;
 elsif rec.request_count>=p_limit then
  raise exception 'Too many requests. Please try again later.' using errcode='P0001';
 else
  update public.rate_limits set request_count=request_count+1,updated_at=now() where key=k;
 end if;
end;
$$;
create or replace function public.submit_public_assessment(p_payload jsonb,p_ip_hash text,p_owner_id uuid default null) returns text
language plpgsql security definer set search_path='' as $$
declare ref text;
begin
 perform public.take_public_rate_limit(p_ip_hash,'assessment',5);
 if length(coalesce(p_payload->>'full_name','')) not between 2 and 180
  or length(coalesce(p_payload->>'email','')) not between 5 and 240
  or length(coalesce(p_payload->>'phone','')) not between 8 and 24
  or coalesce(p_payload->>'state','')='' or coalesce(p_payload->>'district','')=''
  or coalesce(p_payload->>'resource','')='' or coalesce(p_payload->>'interest','')='' then
  raise exception 'Required fields are missing.' using errcode='22023';
 end if;
 insert into public.land_assessments(applicant,owner_id,consent_at) values(p_payload,p_owner_id,now()) returning reference_number into ref;
 return ref;
end;
$$;
create or replace function public.submit_public_contact(p_payload jsonb,p_ip_hash text,p_owner_id uuid default null) returns text
language plpgsql security definer set search_path='' as $$
declare ref text;
begin
 perform public.take_public_rate_limit(p_ip_hash,'contact',8);
 if length(coalesce(p_payload->>'name','')) not between 2 and 180
  or length(coalesce(p_payload->>'email','')) not between 5 and 240
  or length(coalesce(p_payload->>'message','')) not between 3 and 2500 then
  raise exception 'Required fields are missing.' using errcode='22023';
 end if;
 insert into public.contact_messages(message,owner_id,consent_at) values(p_payload,p_owner_id,now()) returning reference_number into ref;
 return ref;
end;
$$;
create or replace function public.submit_public_buyer_inquiry(p_payload jsonb,p_ip_hash text,p_owner_id uuid default null) returns text
language plpgsql security definer set search_path='' as $$
declare ref text;
begin
 perform public.take_public_rate_limit(p_ip_hash,'buyer_inquiry',5);
 if length(coalesce(p_payload->>'name','')) not between 2 and 180
  or length(coalesce(p_payload->>'organization','')) not between 2 and 180
  or length(coalesce(p_payload->>'email','')) not between 5 and 240
  or length(coalesce(p_payload->>'requirements','')) not between 3 and 2000 then
  raise exception 'Required fields are missing.' using errcode='22023';
 end if;
 insert into public.buyer_inquiries(inquiry,owner_id,consent_at) values(p_payload,p_owner_id,now()) returning id::text into ref;
 return 'SCC-BUYER-'||upper(substr(replace(ref,'-',''),1,10));
end;
$$;

alter table public.profiles enable row level security;
alter table public.land_assessments enable row level security;
alter table public.project_status_history enable row level security;
alter table public.project_notes enable row level security;
alter table public.project_documents enable row level security;
alter table public.contact_messages enable row level security;
alter table public.buyers enable row level security;
alter table public.buyer_inquiries enable row level security;
alter table public.project_buyer_matches enable row level security;
alter table public.audit_logs enable row level security;
alter table public.articles enable row level security;
alter table public.faqs enable row level security;
alter table public.methodology_references enable row level security;
alter table public.market_price_assumptions enable row level security;
alter table public.assessment_scenarios enable row level security;
alter table public.notifications enable row level security;
alter table public.rate_limits enable row level security;

create policy profiles_self_read on public.profiles for select to authenticated using(id=(select auth.uid()) or public.has_admin_role());
create policy profiles_admin_update on public.profiles for update to authenticated using(public.has_admin_role()) with check(public.has_admin_role());
create policy assessments_owner_or_ops_read on public.land_assessments for select to authenticated using((owner_id=(select auth.uid()) or public.has_operations_role()) and deleted_at is null);
create policy assessments_owner_insert on public.land_assessments for insert to authenticated with check(owner_id=(select auth.uid()));
create policy assessments_ops_update on public.land_assessments for update to authenticated using(public.has_operations_role()) with check(public.has_operations_role());
create policy status_history_owner_or_ops_read on public.project_status_history for select to authenticated using(public.has_operations_role() or exists(select 1 from public.land_assessments a where a.id=assessment_id and a.owner_id=(select auth.uid())));
create policy project_notes_owner_visible_or_ops on public.project_notes for select to authenticated using(public.has_operations_role() or (owner_visible and exists(select 1 from public.land_assessments a where a.id=assessment_id and a.owner_id=(select auth.uid()))));
create policy project_notes_ops_insert on public.project_notes for insert to authenticated with check(public.has_operations_role());
create policy documents_owner_or_ops_read on public.project_documents for select to authenticated using(public.has_operations_role() or owner_id=(select auth.uid()));
create policy documents_owner_insert on public.project_documents for insert to authenticated with check(owner_id=(select auth.uid()) and exists(select 1 from public.land_assessments a where a.id=assessment_id and a.owner_id=(select auth.uid())));
create policy documents_owner_delete on public.project_documents for delete to authenticated using(owner_id=(select auth.uid()));
create policy contact_ops_read on public.contact_messages for select to authenticated using(public.has_operations_role());
create policy buyers_admin_all on public.buyers for all to authenticated using(public.has_admin_role()) with check(public.has_admin_role());
create policy buyer_inquiries_owner_or_ops_read on public.buyer_inquiries for select to authenticated using(owner_id=(select auth.uid()) or public.has_operations_role());
create policy buyer_matches_ops_read on public.project_buyer_matches for select to authenticated using(public.has_operations_role() or (owner_consent_at is not null and exists(select 1 from public.land_assessments a where a.id=assessment_id and a.owner_id=(select auth.uid()))));
create policy buyer_matches_admin_write on public.project_buyer_matches for all to authenticated using(public.has_admin_role()) with check(public.has_admin_role());
create policy audit_admin_read on public.audit_logs for select to authenticated using(public.has_admin_role());
create policy articles_published_read on public.articles for select to anon,authenticated using(status='published' or public.has_admin_role());
create policy articles_editor_write on public.articles for all to authenticated using(public.current_user_role() in ('super_admin','admin','content_editor')) with check(public.current_user_role() in ('super_admin','admin','content_editor'));
create policy faqs_published_read on public.faqs for select to anon,authenticated using(published or public.has_admin_role());
create policy faqs_editor_write on public.faqs for all to authenticated using(public.current_user_role() in ('super_admin','admin','content_editor')) with check(public.current_user_role() in ('super_admin','admin','content_editor'));
create policy methods_public_read on public.methodology_references for select to anon,authenticated using(active or public.has_admin_role());
create policy methods_admin_write on public.methodology_references for all to authenticated using(public.has_admin_role()) with check(public.has_admin_role());
create policy price_public_read on public.market_price_assumptions for select to anon,authenticated using(expires_at is null or expires_at>=current_date);
create policy price_admin_write on public.market_price_assumptions for all to authenticated using(public.has_admin_role()) with check(public.has_admin_role());
create policy scenario_owner_or_ops_read on public.assessment_scenarios for select to authenticated using(public.has_operations_role() or exists(select 1 from public.land_assessments a where a.id=assessment_id and a.owner_id=(select auth.uid())));
create policy scenario_ops_write on public.assessment_scenarios for all to authenticated using(public.has_operations_role()) with check(public.has_operations_role());
create policy notifications_owner_read on public.notifications for select to authenticated using(user_id=(select auth.uid()) or public.has_admin_role());
create policy notifications_owner_update on public.notifications for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

-- Private documents: size and content-type restrictions also enforced by the bucket.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('project-documents','project-documents',false,10485760,array['application/pdf','image/jpeg','image/png'])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=array['application/pdf','image/jpeg','image/png'];
create policy "project documents owner read" on storage.objects for select to authenticated using(bucket_id='project-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "project documents owner upload" on storage.objects for insert to authenticated with check(bucket_id='project-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "project documents owner delete" on storage.objects for delete to authenticated using(bucket_id='project-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "project documents operations read" on storage.objects for select to authenticated using(bucket_id='project-documents' and public.has_operations_role());

revoke all on function public.submit_public_assessment(jsonb,text,uuid) from public,anon,authenticated;
revoke all on function public.submit_public_contact(jsonb,text,uuid) from public,anon,authenticated;
revoke all on function public.submit_public_buyer_inquiry(jsonb,text,uuid) from public,anon,authenticated;
revoke all on function public.take_public_rate_limit(text,text,integer) from public,anon,authenticated;
grant execute on function public.submit_public_assessment(jsonb,text,uuid) to service_role;
grant execute on function public.submit_public_contact(jsonb,text,uuid) to service_role;
grant execute on function public.submit_public_buyer_inquiry(jsonb,text,uuid) to service_role;
grant execute on function public.take_public_rate_limit(text,text,integer) to service_role;
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.has_operations_role() to authenticated;
grant execute on function public.has_admin_role() to authenticated;
grant select,insert,update,delete on public.profiles,public.land_assessments,public.project_status_history,public.project_notes,public.project_documents,public.contact_messages,public.buyers,public.buyer_inquiries,public.project_buyer_matches,public.audit_logs,public.articles,public.faqs,public.methodology_references,public.market_price_assumptions,public.assessment_scenarios,public.notifications to authenticated;
grant select on public.articles,public.faqs,public.methodology_references,public.market_price_assumptions to anon;

insert into public.methodology_references(programme,methodology_code,title,sector,source_url,source_reviewed_at) values
('India CCTS','BM EN01.001','Grid-connected electricity generation from renewable sources','Energy','https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737','2026-12-07'),
('India CCTS','BM EN01.002','Hydrogen production from electrolysis of water','Energy','https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737','2026-12-07'),
('India CCTS','BM IN02.001','Energy efficiency and fuel switching measures for industrial facilities','Industries','https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737','2026-12-07'),
('India CCTS','BM IN02.002','Hydrogen production using methane extracted from biogas','Industries','https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737','2026-12-07'),
('India CCTS','BM WA03.001','Landfill methane recovery','Waste handling','https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737','2026-12-07'),
('India CCTS','BM WA03.002','Flaring or use of landfill gas','Waste handling','https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737','2026-12-07'),
('India CCTS','BM AG04.001','Methane recovery from livestock and manure management at households and small farms','Agriculture','https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737','2026-12-07'),
('India CCTS','BM FR05.001','Afforestation and reforestation of degraded mangrove habitats','Forestry','https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737','2026-12-07')
on conflict(programme,methodology_code) do update set title=excluded.title,sector=excluded.sector,source_url=excluded.source_url,source_reviewed_at=excluded.source_reviewed_at,active=true;
