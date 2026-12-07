-- Operational workflows for existing assessments. No public project data is created.
alter table public.project_documents
  add column review_status text not null default 'Pending review'
    check (review_status in ('Pending review','Accepted','Replacement requested')),
  add column reviewed_by uuid references auth.users(id) on delete set null,
  add column reviewed_at timestamptz;

create index project_documents_review_queue_idx on public.project_documents(created_at)
  where review_status = 'Pending review';
create index notifications_user_recent_idx on public.notifications(user_id,created_at desc);
revoke update on public.notifications from authenticated;
grant update(read_at) on public.notifications to authenticated;

-- Reviewers can change the decision, while a trigger owns the reviewer and time fields.
revoke update on public.project_documents from authenticated;
grant update(review_status) on public.project_documents to authenticated;
create policy documents_ops_review on public.project_documents for update to authenticated
  using (public.has_operations_role()) with check (public.has_operations_role());
drop policy documents_owner_insert on public.project_documents;
create policy documents_owner_insert on public.project_documents for insert to authenticated
  with check (owner_id = (select auth.uid()) and review_status = 'Pending review'
    and reviewed_by is null and reviewed_at is null
    and split_part(storage_path,'/',1) = owner_id::text
    and split_part(storage_path,'/',2) = assessment_id::text
    and exists (select 1 from public.land_assessments a
      where a.id=project_documents.assessment_id and a.owner_id=project_documents.owner_id));

-- Browser and public-RPC submissions always start as preliminary enquiries.
drop policy assessments_owner_insert on public.land_assessments;
create policy assessments_owner_insert on public.land_assessments for insert to authenticated
  with check (owner_id=(select auth.uid()) and status='Submitted' and
    assigned_to is null and credit_evidence_reference is null and deleted_at is null);

drop policy project_notes_ops_insert on public.project_notes;
create policy project_notes_ops_insert on public.project_notes for insert to authenticated
  with check (public.has_operations_role() and author_id=(select auth.uid()));

create table public.project_technical_reviews (
  assessment_id uuid primary key references public.land_assessments(id) on delete cascade,
  methodology text not null default '' check (char_length(methodology)<=240),
  assessment_summary text not null default '' check (char_length(assessment_summary)<=4000),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.project_technical_reviews enable row level security;
grant select, insert, update on public.project_technical_reviews to authenticated;
create policy technical_reviews_ops_read on public.project_technical_reviews for select to authenticated
  using (public.has_operations_role());
create policy technical_reviews_ops_insert on public.project_technical_reviews for insert to authenticated
  with check (public.has_operations_role() and updated_by=(select auth.uid()));
create policy technical_reviews_ops_update on public.project_technical_reviews for update to authenticated
  using (public.has_operations_role())
  with check (public.has_operations_role() and updated_by=(select auth.uid()));

create function public.operations_staff_directory()
returns table (id uuid, display_name text, role text) language sql stable security definer set search_path='' as $$
  select p.id, p.display_name, p.role from public.profiles p
  where public.has_operations_role() and p.role in ('super_admin','admin','relationship_manager','technical_reviewer')
  order by p.display_name nulls last,p.id;
$$;
revoke all on function public.operations_staff_directory() from public, anon;
grant execute on function public.operations_staff_directory() to authenticated;

create function public.update_workspace_assessment() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  new.updated_at := now();
  if old.assigned_to is distinct from new.assigned_to then
    if new.assigned_to is not null and not exists (
      select 1 from public.profiles p where p.id=new.assigned_to
        and p.role in ('super_admin','admin','relationship_manager','technical_reviewer')
    ) then
      raise exception 'Choose an operations team member.';
    end if;
    insert into public.audit_logs(actor_id,action,table_name,record_id,details)
    values((select auth.uid()),'assignment_changed','land_assessments',new.id,
      jsonb_build_object('from',old.assigned_to,'to',new.assigned_to));
  end if;
  if old.status is distinct from new.status and new.owner_id is not null then
    insert into public.notifications(user_id,assessment_id,kind,title,message)
    values(new.owner_id,new.id,'project_status','Assessment status changed',new.reference_number||': '||new.status);
  end if;
  return new;
end $$;
create trigger workspace_assessment_before_update before update on public.land_assessments
  for each row execute function public.update_workspace_assessment();

create function public.record_workspace_document_review() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if old.review_status is distinct from new.review_status then
    new.reviewed_by := (select auth.uid());
    new.reviewed_at := now();
    insert into public.audit_logs(actor_id,action,table_name,record_id,details)
    values(new.reviewed_by,'document_reviewed','project_documents',new.id,
      jsonb_build_object('assessment_id',new.assessment_id,'from',old.review_status,'to',new.review_status));
    if new.review_status='Replacement requested' then
      insert into public.notifications(user_id,assessment_id,kind,title,message)
      values(new.owner_id,new.assessment_id,'document_review','Replacement document requested',new.original_name);
    end if;
  end if;
  return new;
end $$;
create trigger workspace_document_before_update before update of review_status on public.project_documents
  for each row execute function public.record_workspace_document_review();

create function public.record_workspace_note_notification() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.owner_visible then
    insert into public.notifications(user_id,assessment_id,kind,title,message)
      select a.owner_id,a.id,'project_update','New project team update',a.reference_number
      from public.land_assessments a where a.id=new.assessment_id and a.owner_id is not null and a.deleted_at is null;
  end if;
  return new;
end $$;
create trigger workspace_note_after_insert after insert on public.project_notes
  for each row execute function public.record_workspace_note_notification();

create function public.record_workspace_technical_review() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  new.updated_at := now();
  insert into public.audit_logs(actor_id,action,table_name,record_id,details)
  values((select auth.uid()),'technical_review_saved','land_assessments',new.assessment_id,'{}'::jsonb);
  return new;
end $$;
create trigger workspace_technical_review_before_change before insert or update on public.project_technical_reviews
  for each row execute function public.record_workspace_technical_review();

revoke execute on function public.update_workspace_assessment(), public.record_workspace_document_review(),
  public.record_workspace_note_notification(), public.record_workspace_technical_review() from public, anon, authenticated;
