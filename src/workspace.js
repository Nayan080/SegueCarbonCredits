import { uiIcon } from './ui-icons.js';
import { htmlText, locale, t } from './i18n.js';
import { enableInlineValidation, isPending, loadingState, retryButton, showFeedback, validateFields, withPending } from './ui-state.js';
import { operatingStages, optionLabel, telemetryOptions } from './intake.js';

export const projectStatuses = [
  'Submitted','Under Initial Review','Information Required','Preliminary Screening Completed',
  'Feasibility Assessment','Partner Evaluation','Documentation in Progress',
  'Validation / Registration Coordination','Monitoring','Verification','Credits Issued',
  'Buyer Matchmaking','Commercial Discussion','Completed','Rejected / Not Eligible',
];

export const operationsRoles = ['super_admin','admin','relationship_manager','technical_reviewer'];
const adminRoles = ['super_admin','admin'];
const pageSize = 25;
const docsStates = ['Pending review','Accepted','Replacement requested'];
const assessmentCols = 'id,reference_number,owner_id,applicant,status,assigned_to,credit_evidence_reference,created_at,updated_at';
const attention = ['Submitted','Under Initial Review','Information Required'];
const escape = value => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const date = value => value && Number.isFinite(Date.parse(value))
  ? new Intl.DateTimeFormat(`${locale}-IN`,{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(value)) : '—';
const cta = (href,title) => `<a class="button button-dark button-small" data-link href="${escape(href)}">${htmlText(title)} ${uiIcon('arrow')}</a>`;
const option = (value,title,chosen) => `<option value="${escape(value)}"${value===chosen?' selected':''}>${htmlText(title)}</option>`;
const errorBox = (heading,detail) => `<div class="ws-message"><h2>${htmlText(heading)}</h2><p>${htmlText(detail)}</p></div>`;
const failed = (message,label) => `<p role="status">${htmlText(message)}</p>${retryButton(label)}`;
const empty = (message,action = '') => `<div class="ws-empty"><p>${htmlText(message)}</p>${action}</div>`;
const statusPill = status => `<span class="ws-status${attention.includes(status)||status==='Replacement requested'?' ws-status-attention':''}">${htmlText(status || 'Submitted')}</span>`;

function contactLink(reference = '') {
  return `<a data-link href="/contact${reference?`?reference=${encodeURIComponent(reference)}`:''}">${htmlText("Ask the project team")}</a>`;
}

export function nextProjectAction(status, documents = []) {
  if (['Completed','Rejected / Not Eligible'].includes(status)) return 'Review the latest team update and project history.';
  if (documents.some(file=>file.review_status==='Replacement requested')) return 'Replace the requested document or ask the project team for help.';
  if (status==='Information Required') return 'Read the team’s latest update and share the requested details.';
  if (['Submitted','Under Initial Review'].includes(status)) return 'The team is reviewing your enquiry. Keep your location and resource records handy.';
  if (['Credits Issued','Buyer Matchmaking','Commercial Discussion'].includes(status)) return 'Review project updates for issuance records, buyer discussions or agreed terms.';
  return 'Review the latest team update for any records, milestones or decisions needed.';
}

export function workspacePage({admin,auth,configured}) {
  const title = admin ? 'Project operations' : 'Your project workspace';
  const back = encodeURIComponent(location.pathname + location.search);
  const message = !configured ? `<div class="ws-message"><h2>${htmlText("Online workspace unavailable")}</h2><p>${htmlText("Contact the team for help with an existing enquiry.")}</p>${contactLink()}</div>`
    : !auth?.access_token ? `<div class="ws-message"><h2>${admin?'Staff sign-in required':'Sign in to view your assessments'}</h2>
      <p>${admin?'This workspace is for staff with an assigned role.':'See your assessment status, team updates and private files.'}</p>${cta(`/login?return=${back}`,'Sign in')}</div>`
    : loadingState('Loading your workspace…');
  return `<main class="ws-page"><div class="shell ws-shell"><header class="ws-head">
    <div><h1>${title}</h1>${auth?.user?.email?`<p>${escape(auth.user.email)}</p>`:''}</div>
    ${auth?.access_token?`<button data-logout type="button" class="text-button">${htmlText("Sign out")}</button>`:''}
  </header><div data-workspace>${message}</div></div></main>`;
}

function makeUrl(table, params = {}) {
  const query = new URLSearchParams(params).toString();
  return table + (query ? '?'+query : '');
}

function pageLink(base, query) {
  const search = new URLSearchParams();
  for(const [name,value] of Object.entries(query)) {
    if(value && !(name==='page'&&value===1))search.set(name,value);
  }
  return base + (search.size ? '?'+search : '');
}

function recordLink(base,id,filters) {
  return pageLink(base,{...filters,project:id});
}

function queueFilters(params) {
  const status=projectStatuses.includes(params.get('status'))?params.get('status'):'';
  const requested=params.get('page');
  const page=requested&&/^\d+$/.test(requested)?Math.min(40000,Math.max(1,Number(requested))):1;
  return {status,page};
}

function tabs(base, active, role) {
  const available = role==='content_editor' ? [['content','Knowledge content']]
    : [['projects','Project queue'],['buyer-inquiries','Buyer enquiries'],...(adminRoles.includes(role)?[['buyers','Buyer directory'],['content','Knowledge content']]:[])];
  return `<nav class="ws-tabs" aria-label="${htmlText("Operations views")}">${available.map(([key,label])=>`<a data-link href="${pageLink(base,key==='projects'?{}:{tab:key})}"${key===active?' aria-current="page"':''}>${label}</a>`).join('')}</nav>`;
}

function staffName(id,staff) {
  if (!id) return 'Unassigned';
  const person=staff.find(entry=>entry.id===id);
  return person?.display_name || `Staff member ${id.slice(0,8)}`;
}

function recordsView(rows, {base,admin,staff,filters,total}) {
  if (!rows.length) return `<div class="ws-message"><h3>${admin?'No applications in this view':'No assessments yet'}</h3>
    <p>${filters.page>1?'Return to the first page to see the latest records.':filters.status?'No assessments match this status.':admin?'New submissions will appear in this queue.':'Start a preliminary assessment while signed in to create a trackable project record.'}</p>
    ${filters.page>1||filters.status?cta(base,'Reset filters and return to the first page'):admin?retryButton('Refresh applications'):cta('/assessment','Start an assessment')}</div>`;
  const maxPage=Number.isInteger(total)?Math.max(1,Math.ceil(total/pageSize)):null;
  return `<div class="ws-table-region"><table class="ws-table" role="table"><caption class="exp-sr">${admin?'Project queue':'Your assessments'}</caption>
    <thead role="rowgroup"><tr role="row"><th scope="col">${htmlText("Assessment")}</th><th scope="col">${htmlText("Status")}</th><th scope="col">${admin?'Assignee':'Next action'}</th><th scope="col">${htmlText("Updated")}</th></tr></thead>
    <tbody role="rowgroup">${rows.map(row=>`<tr role="row">
      <td role="cell" data-label="${htmlText('Assessment')}"><a data-link href="${escape(recordLink(base,row.id,filters))}"><strong>${escape(row.reference_number)}</strong></a>
        <small translate="no">${escape([admin?row.applicant?.full_name:null,t(row.applicant?.resource),t(row.applicant?.state)].filter(Boolean).join(' · '))}</small></td>
      <td role="cell" data-label="${htmlText('Status')}">${statusPill(row.status)}</td>
      <td role="cell" data-label="${htmlText(admin?'Assignee':'Next action')}">${htmlText(admin?staffName(row.assigned_to,staff):nextProjectAction(row.status))}</td>
      <td role="cell" data-label="${htmlText('Updated')}">${date(row.updated_at||row.created_at)}</td></tr>`).join('')}</tbody></table></div>
    ${filters.page>1 || rows.length===pageSize && (maxPage===null || filters.page<maxPage)?`<nav class="ws-pagination" aria-label="${htmlText("Assessment pages")}">
      ${filters.page>1?`<a data-link href="${pageLink(base,{...filters,page:filters.page-1})}">${htmlText("← Previous page")}</a>`:''}
      <span>${htmlText("Page")} ${filters.page}${maxPage===null?'':` of ${maxPage}`}</span>
      ${rows.length===pageSize&&(maxPage===null||filters.page<maxPage)?`<a data-link href="${pageLink(base,{...filters,page:filters.page+1})}">${htmlText("Next page →")}</a>`:''}</nav>`:''}`;
}

const factSection = (title, pairs) => {
  const visible = pairs.filter(pair=>pair[1]!==null&&pair[1]!==undefined&&String(pair[1]).trim());
  return `<section class="ws-block"><h2>${title}</h2>${visible.length?`<dl class="ws-facts">${visible.map(([name,value])=>`<div><dt>${escape(name)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`:`<p>${htmlText("No details were supplied.")}</p>`}</section>`;
};

function assessmentFacts(row) {
  const a = row.applicant ?? {};
  const fitLabels = { priority:'High fit for priority screening', review:'Prior consideration / additionality review', screen:'Methodology and grouped scale review' };
  const intake = [['Operating status',optionLabel(operatingStages,a.operational_status)],['Initial monitoring evidence',optionLabel(telemetryOptions,a.telemetry_readiness)],['Preliminary screen',fitLabels[a.preliminary_fit]]];
  return factSection('Applicant', [['Name',a.full_name],['Applicant type',a.applicant_type],['Email',a.email],['Phone',a.phone]])
    + (a.asset_type?factSection('Intake screening',intake):'')
    + factSection('Location and resource', [['Country',a.country],['State or territory',a.state],['District',a.district],['Village or town',a.village],['Approximate location',a.location],['Resource',a.resource],['Rights',a.ownership],['Area',a.area&&[a.area,a.unit].filter(Boolean).join(' ')],['Use',a.land_use],['Documents available',a.land_records],['Other carbon project',a.other_project],['Current practices',a.vegetation],['Proposed activity',a.proposed_activity],['Expected duration (years)',a.duration],['Pathway of interest',a.interest],['Operating scale',a.capacity],['Other information',a.notes]]);
}

function reviewFields(row,staff,technical,staffFailed) {
  const review=technical?.rows[0];
  return `<section class="ws-block"><h2>${htmlText("Review and assignment")}</h2>
    <form data-project-status class="ws-form"><div class="ws-form-pair">
      <label>${htmlText("Status")}<select name="status">${projectStatuses.map(status=>option(status,status,row.status)).join('')}</select></label>
      <label>${htmlText("Assign to")}<select name="assigned_to"${staffFailed?' disabled':''}>${option('','Unassigned',row.assigned_to??'')}
      ${row.assigned_to&&!staff.some(person=>person.id===row.assigned_to)?option(row.assigned_to,'Current assignee',row.assigned_to):''}
      ${staff.map(person=>option(person.id,[staffName(person.id,staff),person.role.replaceAll('_',' ')].join(' · '),row.assigned_to)).join('')}</select></label></div>
      ${staffFailed?failed('The staff list is unavailable. You can still save the project status.','Retry staff list'):''}
      <label data-evidence-wrap${row.status==='Credits Issued'?'':' hidden'}>${htmlText("Programme or registry issuance reference")}<input name="evidence" maxlength="500" value="${escape(row.credit_evidence_reference)}"${row.status==='Credits Issued'?' required':' disabled'}></label>
      <div class="ws-form-actions"><button class="button button-dark button-small">${htmlText("Save review status")}</button><span role="status"></span></div>
    </form>
    ${technical?.failed?`<div class="ws-form-sub"><h3>${htmlText("Technical assessment")}</h3>${failed('The technical assessment could not be loaded.','Retry technical assessment')}</div>`:
    `<form data-technical-review class="ws-form ws-form-sub"><h3>${htmlText("Technical assessment")}</h3>
      <label>${htmlText("Programme or methodology under review")}<input name="methodology" maxlength="240" value="${escape(review?.methodology)}"></label>
      <label>${htmlText("Internal assessment")}<textarea name="assessment_summary" rows="4" maxlength="4000">${escape(review?.assessment_summary)}</textarea></label>
      <p>${htmlText("Internal to the operations team. Share a separate update if the project owner needs to respond.")}</p>
      <div class="ws-form-actions"><button class="button button-outline button-small">${htmlText("Save technical assessment")}</button><span role="status"></span></div>
    </form>`}</section>`;
}

function documentsView(row,result,admin) {
  const files=result.rows;
  return `<section class="ws-block" id="project-documents"><h2>${htmlText("Documents")}</h2>
    ${result.failed?failed('Files could not be loaded.','Retry documents'):files.length?`<ul class="ws-list">${files.map(file=>`<li><div><button class="text-button ws-file" type="button" data-open-document="${escape(file.id)}">${escape(file.original_name)}</button>
      <small>${htmlText("Uploaded")} ${date(file.created_at)}${file.reviewed_at?` · Reviewed ${date(file.reviewed_at)}`:''}</small></div>
      ${admin&&file.review_status?`<form data-document-review="${escape(file.id)}" class="ws-document-review"><label><span class="exp-sr">${htmlText("Review of")} ${escape(file.original_name)}</span><select name="status">${docsStates.map(value=>option(value,value,file.review_status)).join('')}</select></label>
        <button type="submit" class="button button-outline button-small">${htmlText("Save")}</button><span role="status"></span></form>`:statusPill(file.review_status||'Review not recorded')}</li>`).join('')}</ul>`:empty(admin?'No files have been uploaded. Request any missing evidence in a project update.':'No files have been uploaded. Add a file below if the team asks for evidence.',admin?`<a href="#project-updates">${htmlText("Write a project update")}</a>`:'')}
    ${admin?'':`<label class="ws-upload">${htmlText("Add a PDF, JPEG or PNG (up to 10 MB)")}<input data-project-upload="${escape(row.id)}" type="file" accept="application/pdf,image/jpeg,image/png" aria-describedby="project-document-feedback"></label>`}
    <p id="project-document-feedback" data-document-feedback role="status"></p>
  </section>`;
}

function updatesView(result,admin) {
  return `<section class="ws-block" id="project-updates"><h2>${htmlText("Project team updates")}</h2>
    ${result.failed?failed('Updates could not be loaded.','Retry updates'):result.rows.length?`<ol class="ws-list ws-history">${result.rows.map(note=>`<li><div><p translate="no">${escape(note.note)}</p><small>${date(note.created_at)}${admin?htmlText(note.owner_visible?' · Shared with owner':' · Internal'):''}</small></div></li>`).join('')}</ol>`:empty(admin?'No team updates yet. Use the form below to record one.':'No team updates yet. Shared updates will appear here.',admin?'':contactLink())}
    ${admin?`<form data-project-note class="ws-form"><label>${htmlText("Project update")}<textarea name="note" rows="3" maxlength="4000" required></textarea></label><label class="consent"><input type="checkbox" name="owner_visible"><span>${htmlText("Share this update with the project owner")}</span></label>
      <div class="ws-form-actions"><button class="button button-outline button-small">${htmlText("Save update")}</button><span role="status"></span></div></form>`:''}
  </section>`;
}

function historyView(result,audit) {
  const labels = {status_changed:'Status changed',assignment_changed:'Assignee changed',document_reviewed:'Document reviewed',technical_review_saved:'Technical assessment saved'};
  const history = result.failed ? failed('Milestone history could not be loaded.','Retry milestones') : result.rows.length
    ? `<ol class="ws-list ws-history">${result.rows.map(event=>`<li><div><strong>${escape(event.new_status)}</strong><small>${date(event.created_at)}</small>${event.note?`<p>${escape(event.note)}</p>`:''}</div></li>`).join('')}</ol>`
    : empty('Milestones will appear as the project moves through review.',`<a href="#project-updates">${htmlText("View project updates")}</a>`);
  return `<section class="ws-block"><h2>${htmlText("Milestones")}</h2>${history}
    ${audit?`<details class="ws-audit"><summary>${htmlText("Staff audit history")}</summary>${audit.failed?failed('The audit log could not be loaded.','Retry audit history'):audit.rows.length?`<ol class="ws-list">${audit.rows.map(item=>`<li><div><strong>${escape(labels[item.action]||item.action)}</strong><small>${date(item.created_at)}</small></div></li>`).join('')}</ol>`:empty('No staff actions have been recorded for this project yet.')}</details>`:''}
  </section>`;
}

function notificationsView(result) {
  const unread=result.rows.filter(item=>!item.read_at).length;
  return `<aside class="ws-block ws-alerts"><h2>${htmlText("Notifications")}${unread?` <span class="ws-count">${unread}</span>`:''}</h2>
    ${result.failed?failed('Notifications could not be loaded.','Retry notifications'):result.rows.length?`<ul class="ws-list">${result.rows.map(item=>`<li><div>
      ${item.assessment_id?`<a data-link href="${recordLink('/dashboard',item.assessment_id)}"><strong>${escape(item.title)}</strong></a>`:`<strong>${escape(item.title)}</strong>`}
      <p>${escape(item.message)}</p><small>${date(item.created_at)}</small></div>${item.read_at?'':`<button type="button" class="text-button" data-read-notification="${escape(item.id)}">${htmlText("Mark read")}</button>`}</li>`).join('')}</ul>`:empty('Project updates and document requests will appear here.',`<a href="#workspace-applications">${htmlText("View your assessments")}</a>`)}
    <p data-notification-feedback role="status"></p></aside>`;
}

export async function loadWorkspace(root, context) {
  const {admin,account,request,params,loadOpsPane,storage} = context;
  const base=admin?'/admin':'/dashboard';
  const id=params.get('project');
  const filters=queueFilters(params);
  const returnUrl=pageLink(base,filters);
  const reload=()=>{
    root.innerHTML=loadingState('Loading your workspace…');
    loadWorkspace(root,context);
  };
  const bindRetries=()=>root.querySelectorAll('[data-retry]').forEach(button=>button.addEventListener('click',reload));
  const showLoadError=(heading,description,label,prefix='',action='')=>{
    if(!root.isConnected)return;
    root.innerHTML=prefix+`<div class="ws-message"><h2>${heading}</h2>${failed(description,label)}${action}</div>`;
    bindRetries();
  };
  const get=async (path,options)=>{
    const response=await request(path,options);
    if(!response.ok) throw new Error('The service could not load or save this information.');
    return response;
  };
  const getRows=async (path, options)=>{
    const rows=await (await get(path,options)).json();
    if(!Array.isArray(rows))throw new Error('The service did not return the requested list.');
    return rows;
  };
  const optional=async (path,options)=>{
    try { return {rows:await getRows(path,options),failed:false}; }
    catch { return {rows:[],failed:true}; }
  };
  const filterByAssessment=table=>makeUrl(table,{select:'*',assessment_id:`eq.${id}`,order:'created_at.desc',limit:50});
  const linkFailure=()=>`<div class="ws-message"><h2>${htmlText("Assessment unavailable")}</h2><p>${htmlText("Check the link or return to your assessments. Projects are visible to accounts with permission to view them.")}</p>${cta(returnUrl,'Return to assessments')}</div>`;
  let role='project_owner', staff=[];
  if(admin) {
    try {
      const [profile]=await getRows(makeUrl('profiles',{select:'role',id:`eq.${account.id}`}));
      role=profile?.role;
      if(!operationsRoles.includes(role)&&role!=='content_editor') {
        root.innerHTML=errorBox('Staff access required','This account has no role in the operations workspace.');
        return;
      }
    } catch {
      showLoadError('Could not open operations','The staff role could not be checked.','Retry operations');
      return;
    }
  }
  if(!root.isConnected) return;
  const pane=params.get('tab')||'projects';
  if(admin&&(role==='content_editor'||pane!=='projects')) {
    const allowed = role==='content_editor' ? ['content'] : ['buyer-inquiries',...(adminRoles.includes(role)?['buyers','content']:[])];
    const selected=allowed.includes(pane)?pane:role==='content_editor'?'content':null;
    root.innerHTML=tabs(base,selected,role)+'<section class="ws-block ws-ops-pane" data-ops-pane></section>';
    const host=root.querySelector('[data-ops-pane]');
    if(selected) loadOpsPane(host,selected);
    else host.innerHTML=errorBox('This view is restricted','Use the operations navigation to open a view available to your role.');
    return;
  }
  const nav=admin?tabs(base,'projects',role):'';
  let staffFailed=false;
  if(admin) {
    const roster=await optional('rpc/operations_staff_directory',{method:'POST',body:{}});
    staff=roster.rows;
    staffFailed=roster.failed;
  }
  const listFilters={deleted_at:'is.null',...(admin?{}:{owner_id:`eq.${account.id}`})};
  if(id!==null) {
    const load=async message=>{
      if(!uuid.test(id)) { root.innerHTML=nav+linkFailure(); return; }
      try {
        const [row]=await getRows(makeUrl('land_assessments',{...listFilters,select:assessmentCols,id:`eq.${id}`}));
        if(!row) { root.innerHTML=nav+linkFailure(); return; }
        const [documents,updates,history,technical,audit]=await Promise.all([
          optional(filterByAssessment('project_documents')),
          optional(makeUrl('project_notes',{select:'note,owner_visible,created_at',assessment_id:`eq.${id}`,...(!admin?{owner_visible:'is.true'}:{}),order:'created_at.desc',limit:50})),
          optional(filterByAssessment('project_status_history')),
          admin?optional(makeUrl('project_technical_reviews',{select:'methodology,assessment_summary',assessment_id:`eq.${id}`})):null,
          adminRoles.includes(role)?optional(makeUrl('audit_logs',{select:'action,created_at',or:`(record_id.eq.${id},details->>assessment_id.eq.${id})`,order:'created_at.desc',limit:50})):null,
        ]);
        if(!root.isConnected) return;
        root.innerHTML=nav+`<a data-link class="ws-back" href="${escape(returnUrl)}">← ${admin?'Back to project queue':'Back to your assessments'}</a>
          <header class="ws-project-head"><div><p>${escape(row.reference_number)}</p><h2>${escape(row.applicant?.resource||'Project enquiry')}</h2></div>${statusPill(row.status)}</header>
          <p class="ws-feedback" role="status" data-workspace-message${message?' tabindex="-1"':''}>${escape(message)}</p>
          <div class="ws-detail-grid"><div>
            ${admin?'':`<section class="ws-next"><h2>${htmlText("Next action")}</h2><p>${escape(nextProjectAction(row.status,documents.rows))}</p>${contactLink(row.reference_number)}</section>`}
            ${admin?reviewFields(row,staff,technical,staffFailed):''}
            ${documentsView(row,documents,admin)}${updatesView(updates,admin)}${historyView(history,audit)}
          </div><aside>${factSection('Overview',[['Submitted',date(row.created_at)],['Last updated',date(row.updated_at)],...(admin?[['Assignee',staffName(row.assigned_to,staff)]]:[]),['Issuance reference',row.credit_evidence_reference]])}${assessmentFacts(row)}</aside></div>`;
        if(message) root.querySelector('[data-workspace-message]')?.focus({preventScroll:true});
        bindRetries();
        const statusForm=root.querySelector('[data-project-status]');
        if(statusForm) {
          const status=statusForm.elements.namedItem('status'), evidence=statusForm.elements.namedItem('evidence');
          status.addEventListener('change',()=>{
            const required=status.value==='Credits Issued';
            evidence.required=required;
            evidence.disabled=!required;
            root.querySelector('[data-evidence-wrap]').hidden=!required;
            if(!required)evidence.dispatchEvent(new Event('change',{bubbles:true}));
          });
          bindWrite(statusForm,async data=>{
            await get(makeUrl('land_assessments',{id:`eq.${id}`}),{method:'PATCH',body:{
              status:data.status,...(!staffFailed?{assigned_to:data.assigned_to||null}:{}),
              ...(data.status==='Credits Issued'?{credit_evidence_reference:data.evidence.trim()}:{}),
            }});
            await load(staffFailed?'Project status saved.':'Project status and assignment saved.');
          });
        }
        bindWrite(root.querySelector('[data-technical-review]'),async data=>{
          await get(makeUrl('project_technical_reviews',{on_conflict:'assessment_id'}),{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:{
            assessment_id:id,methodology:data.methodology.trim(),assessment_summary:data.assessment_summary.trim(),updated_by:account.id,
          }});
          await load('Technical assessment saved.');
        });
        bindWrite(root.querySelector('[data-project-note]'),async data=>{
          await get('project_notes',{method:'POST',body:{assessment_id:id,author_id:account.id,note:data.note.trim(),owner_visible:data.owner_visible==='on'}});
          await load(data.owner_visible?'Update shared with the project owner.':'Internal update saved.');
        });
        root.querySelectorAll('[data-document-review]').forEach(form=>bindWrite(form,async data=>{
          await get(makeUrl('project_documents',{id:`eq.${form.dataset.documentReview}`}),{method:'PATCH',body:{review_status:data.status}});
          await load('Document review saved.');
        }));
        const documentMessage=root.querySelector('[data-document-feedback]');
        root.querySelectorAll('[data-open-document]').forEach(button=>button.addEventListener('click',()=>{
          const file=documents.rows.find(item=>item.id===button.dataset.openDocument);
          if(!file) return;
          const download=()=>withPending(button,'Preparing download…',async()=>{
            showFeedback(documentMessage,`Preparing ${file.original_name}…`);
            try { await storage.download(file);showFeedback(documentMessage,'Download started.'); }
            catch { showFeedback(documentMessage,'Could not download the file. Check your connection and access.',{error:true,retry:download,label:'Retry download'}); }
          },documentMessage);
          download();
        }));
        const upload=root.querySelector('[data-project-upload]');
        upload?.addEventListener('change',async()=>{
          const file=upload.files[0];
          if(!file) return;
          const send=async()=>{
            if(upload.disabled||isPending(documentMessage))return;
            upload.disabled=true;
            showFeedback(documentMessage,'Uploading document…');
            documentMessage.classList.add('ui-loading');
            upload.removeAttribute('aria-invalid');
            try { await storage.upload(id,file);await load('Document uploaded. The project team can now review it.'); }
            catch(err) {
              if(err.fileInvalid)upload.setAttribute('aria-invalid','true');
              showFeedback(documentMessage,err.message,{
                error:true,retry:err.fileInvalid?undefined:err.refreshRequired?reload:send,
                label:err.refreshRequired?'Reload project':'Retry upload',
              });
            } finally {
              documentMessage.classList.remove('ui-loading');
              upload.disabled=false;
              upload.value='';
            }
          };
          await send();
        });
      } catch {
        const description=message ? `${message} The latest project data could not be loaded.` : 'Check your connection and try loading the project again.';
        showLoadError('Could not load the assessment',description,'Retry project',nav,cta(returnUrl,'Return to assessments'));
      }
    };
    await load();
    return;
  }
  try {
    const {status,page}=filters;
    const list=get(makeUrl('land_assessments',{...listFilters,select:assessmentCols,order:'created_at.desc,id.desc',
      offset:(page-1)*pageSize,limit:pageSize,...(status?{status:`eq.${status}`}:{})}),{prefer:'count=exact'});
    const extras=admin ? Promise.all([
      count(request,makeUrl('land_assessments',{...listFilters,select:'id',status:`in.(${attention.map(s=>`"${s}"`).join(',')})`})),
      count(request,makeUrl('land_assessments',{...listFilters,select:'id',assigned_to:'is.null',status:'not.in.(Completed,"Rejected / Not Eligible")'})),
      count(request,makeUrl('project_documents',{select:'id',review_status:'eq.Pending review'})),
      count(request,makeUrl('buyer_inquiries',{select:'id',status:'eq.New'})),
      optional(makeUrl('project_status_history',{select:'assessment_id,new_status,created_at',order:'created_at.desc',limit:5})),
      optional(makeUrl('project_documents',{select:'assessment_id,original_name,created_at',review_status:'eq.Pending review',order:'created_at.asc',limit:5})),
    ]) : optional(makeUrl('notifications',{select:'id,assessment_id,title,message,read_at,created_at',user_id:`eq.${account.id}`,order:'read_at.asc.nullsfirst,created_at.desc',limit:12}));
    const [response, extra]=await Promise.all([list,extras]);
    const rows=await response.json();
    if(!Array.isArray(rows))throw new Error('The service did not return an assessment list.');
    const total=readCount(response);
    if(!root.isConnected) return;
    root.innerHTML=nav+`${admin?metricsView(extra,base):''}
      ${staffFailed?`<div class="ws-message">${failed('Assignee names are unavailable.','Retry staff list')}</div>`:''}
      <div class="ws-index-grid${admin?' ws-index-admin':''}">
      <section class="ws-block" id="workspace-applications"><div class="ws-toolbar"><h2>${admin?'Applications':'Your assessments'}</h2>${admin?'':cta('/assessment','New assessment')}</div>
      ${admin||rows.length||status?`<label class="ws-filter">${htmlText("Filter by status")}<select data-workspace-filter>${option('','All statuses',status)}${projectStatuses.map(item=>option(item,item,status)).join('')}</select></label>`:''}
      ${recordsView(rows,{base,admin,staff,filters:{status,page},total})}</section>
      ${admin?queuesView(extra,base):notificationsView(extra)}
    </div>`;
    bindRetries();
    root.querySelector('[data-workspace-filter]')?.addEventListener('change',event=>context.navigate(pageLink(base,{status:event.target.value})));
    root.querySelectorAll('[data-read-notification]').forEach(button=>button.addEventListener('click',()=>{
      const message=root.querySelector('[data-notification-feedback]');
      const mark=()=>withPending(button,'Marking read…',async()=>{
        showFeedback(message,'');
        try {
          await get(makeUrl('notifications',{id:`eq.${button.dataset.readNotification}`,user_id:`eq.${account.id}`}),{method:'PATCH',body:{read_at:new Date().toISOString()}});
          const badge=root.querySelector('.ws-count');
          if(badge) { const n=Number(badge.textContent)-1;if(n)badge.textContent=String(n);else badge.remove(); }
          const restoreFocus=document.activeElement===button||document.activeElement===document.body;
          button.replaceWith(document.createTextNode('Read'));
          showFeedback(message,'Notification marked as read.');
          if(restoreFocus) { message.tabIndex=-1;message.focus({preventScroll:true}); }
        } catch {
          showFeedback(message,'Could not mark the notification as read.',{error:true,retry:mark});
        }
      },message);
      mark();
    }));
  } catch {
    showLoadError('Could not load the workspace','Your records could not be loaded. Check your connection and try again.','Retry assessments',nav);
  }
}

function bindWrite(form,save) {
  if(!form) return;
  enableInlineValidation(form);
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(isPending(form)||!validateFields(form.elements))return;
    const button=form.querySelector('[type=submit], button:not([type])'), message=form.querySelector('span[role=status]');
    showFeedback(message,'Saving…');
    await withPending(button,'Saving…',async()=>{
      try { await save(Object.fromEntries(new FormData(form))); }
      catch(err) { showFeedback(message,err.message,{error:true,retry:()=>form.requestSubmit(button)}); }
    },form);
  });
}

function readCount(response) {
  const value=response.headers.get('content-range')?.split('/').at(-1);
  return value&&/^\d+$/.test(value)?Number(value):null;
}

async function count(request,path) {
  try { const response=await request(path,{method:'HEAD',prefer:'count=exact'});return response.ok?readCount(response):null; }
  catch { return null; }
}

function metricsView([pending,unassigned,documents,buyers],base) {
  return `<section class="ws-metrics" aria-label="${htmlText("Operations overview")}">${[
    ['Intake and follow-up',pending,'Includes new, under review and information required'],
    ['Unassigned open projects',unassigned,'Applications without an operations assignee'],
    ['Documents to review',documents,'Files awaiting a decision'],
    ['New buyer enquiries',buyers,'Open the buyer enquiry queue'],
  ].map(([label,value,description],index)=>`<div><b>${value??'—'}</b>${index===3?`<a data-link href="${pageLink(base,{tab:'buyer-inquiries'})}">${label}</a>`:`<strong>${label}</strong>`}<small>${value===null?'Count unavailable':description}</small></div>`).join('')}
    ${[pending,unassigned,documents,buyers].includes(null)?retryButton('Retry overview'):''}</section>`;
}

function queuesView([,,,,activity,documents],base) {
  const list=(result,title,value,emptyMessage)=>`<section class="ws-block"><h2>${title}</h2>${result.failed?failed('This queue is unavailable.','Retry '+title.toLowerCase()):result.rows.length
    ? `<ul class="ws-list">${result.rows.map(item=>`<li><div><a data-link href="${recordLink(base,item.assessment_id)}">${escape(value(item))}</a><small>${date(item.created_at)}</small></div></li>`).join('')}</ul>`
    : empty(emptyMessage,`<a href="#workspace-applications">${htmlText("View the project queue")}</a>`)}</section>`;
  return `<aside>${list(documents,'Awaiting document review',item=>item.original_name,'No documents are waiting for review.')}${list(activity,'Recent status activity',item=>item.new_status,'No status changes have been recorded.')}</aside>`;
}
