import { summaryLabel } from './ui-icons.js';
import { applicantRoles, assetTypes, operatingStages, optionLabel, preliminaryFit, telemetryOptions } from './intake.js';
import { areaUnits } from './project-data.js';
import { htmlText, t } from './i18n.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export const assessmentSteps = [
  ['Asset and operating status','Choose what you want to assess and tell us whether it is already operating.'],
  ['Location','Select the state or union territory and enter the district.'],
  ['Scale and monitoring','Share the approximate capacity and what measurement records are available.'],
  ['Preliminary Eligibility & Additionality Pre-Check','See what your answers suggest before sharing contact details.'],
  ['Your role and goals','Tell us how you’re involved and what you want to achieve.'],
  ['Contact details and consent','Provide a way for the project team to respond to this enquiry.'],
  ['Review & submit','Check the summary before sending it for technical review.'],
];

const preChecks = {
  priority: ['High Fit — Fast-Track Grouped Pool','This asset type and operating stage are a starting point for priority screening. We still need to check carbon rights, the methodology, prior consideration and monitoring evidence.'],
  review: ['Prior Consideration / Additionality Review Needed','Already-operating assets need evidence of prior consideration where required. Standard grid-connected rooftop solar typically does not qualify on its own. Share the activity dates and records so we can check the relevant method.'],
  screen: ['Methodology and Grouped Scale Review Needed','We’ll check whether the programme covers the activity, what the baseline would be and whether there are similar assets to group.'],
};

const goals = [
  ['Check pathway eligibility','Check pathway eligibility'],
  ['Join a grouped project','Join a grouped project'],
  ['Partner before commissioning','Partner before commissioning'],
  ['Plan monitoring and evidence','Plan monitoring and evidence'],
  ['Not sure — help me identify an opportunity','Not sure — help me identify an opportunity'],
];

export function assessmentFields(data,step,states) {
  const input=(name,title,type='text',attrs='')=>`<label>${escape(title)}<input name="${name}" type="${type}" value="${escape(data[name])}" ${attrs}></label>`;
  const select=(name,title,options,required = true)=>`<label>${escape(title)}<select name="${name}" ${required?'required':''}>
    <option value="">${htmlText('Choose one')}</option>${options.map(([value,english])=>`<option value="${escape(value)}"${data[name]===value?' selected':''}>${escape(t(english))}</option>`).join('')}</select></label>`;
  const plain = options=>options.map(value=>[value,value]);

  switch(step) {
    case 0:
      return `<div class="form-grid">${select('asset_type',t('Asset / pathway type'),assetTypes)}
        ${select('operational_status',t('Operational status'),operatingStages)}</div>`;
    case 1:
      return `<div class="form-grid">${select('state',t('State or union territory'),plain(states))}
        ${input('district',t('District'),'text','required maxlength="240"')}
        ${input('village',t('Village or city (optional)'))}
        ${input('location',t('Approximate location (optional)'))}</div>`;
    case 2:
      return `<div class="form-grid">${input('capacity',t('Asset scale or capacity'),'text','required maxlength="240"')}
        ${select('telemetry_readiness',t('Telemetry or monitoring available'),telemetryOptions)}</div>
        <p class="field-hint">${htmlText('Include units if known, such as tonnes per day, boiler steam output, hectares or number of vehicles. Enter “Not yet known” if you are still planning.')}</p>
        <details class="audit-method-detail">${summaryLabel(htmlText('Add optional land and asset details'))}<div class="form-grid">
        ${input('area',t('Approximate land area'),'number','min="0" step="any"')}
        ${select('unit',t('Area unit'),plain(areaUnits),false)}
        ${input('ownership',t('Rights to the land or asset'))}
        ${input('land_use',t('Current land use'))}
        ${input('land_records',t('Available land or asset records'))}
        ${input('other_project',t('Existing carbon project participation'))}
        ${input('vegetation',t('Existing vegetation or practice'))}
        ${input('proposed_activity',t('Proposed activity'))}
        ${input('duration',t('Project duration (years)'),'number','min="0" step="any"')}
        </div></details>`;
    case 3: {
      const result=preliminaryFit(data.asset_type,data.operational_status);
      const [title,body]=preChecks[result];
      return `<div class="market-callout intake-precheck" data-fit="${result}"><h3>${htmlText(title)}</h3><p>${htmlText(body)}</p>
        <p><strong>${htmlText('Preliminary only. The pre-check does not determine eligibility or forecast issuance.')}</strong></p></div>`;
    }
    case 4:
      return `<div class="form-grid">${select('applicant_role',t('Applicant role'),applicantRoles)}
        ${select('interest',t('Primary goal'),goals)}
        <div class="field-full"><label>${htmlText('Project notes (optional)')}<textarea name="notes" rows="4" maxlength="1800">${escape(data.notes)}</textarea></label></div></div>`;
    case 5:
      return `<div class="form-grid">${input('full_name',t('Full name'),'text','required autocomplete="name" maxlength="240"')}
        ${input('phone',t('Mobile number'),'tel','required autocomplete="tel" maxlength="21"')}
        ${input('email',t('Email address'),'email','required autocomplete="email" maxlength="240"')}</div>
        <p class="intake-consent-title"><strong>${htmlText('DPDP Act 2023 consent')}</strong></p>
        <label class="consent"><input type="checkbox" name="consent"${data.consent?' checked':''} required>
          <span>${htmlText('I consent to SegueCarbonCredits using my contact and project details to review this enquiry and contact me about it.')}</span></label>
        <p class="field-hint">${htmlText('Read the ')}<a data-link href="/privacy">${htmlText('Privacy Policy')}</a>${htmlText('. To withdraw consent, ')}<a data-link href="/contact">${htmlText('contact us')}</a>${htmlText('. Do not share identity numbers or bank details.')}</p>
        <div class="honeypot" aria-hidden="true">${input('website','Leave blank','text','tabindex="-1" autocomplete="off"')}</div>`;
    default: {
      const summary = [
        [t('Asset'),optionLabel(assetTypes,data.asset_type)],
        [t('Operating status'),optionLabel(operatingStages,data.operational_status)],
        [t('Location'),[data.village,data.district,data.state,data.country].filter(Boolean).join(', ')],
        [t('Approximate location'),data.location],
        [t('Capacity'),data.capacity],
        [t('Monitoring'),optionLabel(telemetryOptions,data.telemetry_readiness)],
        [t('Land area'),data.area&&[data.area,data.unit].filter(Boolean).join(' ')],
        [t('Rights'),data.ownership],[t('Land use'),data.land_use],
        [t('Asset records'),data.land_records],[t('Existing project'),data.other_project],
        [t('Existing practice'),data.vegetation],[t('Proposed activity'),data.proposed_activity],
        [t('Duration (years)'),data.duration],
        [t('Role'),optionLabel(applicantRoles,data.applicant_role)],
        [t('Goal'),optionLabel(goals,data.interest)],
        [t('Name'),data.full_name],[t('Mobile'),data.phone],[t('Email'),data.email],
        [t('Notes'),data.notes],
      ];
      return `<div class="review-box"><b>${htmlText('Your enquiry summary')}</b><div>${summary.filter(([,value])=>value).map(([name,value])=>`<span>${escape(name)}</span><b>${escape(value)}</b>`).join('')}</div></div>
        <p class="field-hint">${htmlText('You gave consent in Step 6. Go back if you need to change your contact details or consent.')}</p>`;
    }
  }
}
