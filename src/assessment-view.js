import { applicantRoles, assetTypes, operatingStages, optionLabel, preliminaryFit, telemetryOptions } from './intake.js';
import { areaUnits } from './project-data.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const localize = (hindi,english,translation) => hindi ? translation : english;

export const assessmentSteps = [
  ['Asset and operating status','Choose what you want to assess and tell us whether it is already operating.','परिसंपत्ति और संचालन की स्थिति','चुनें कि किस परिसंपत्ति की जाँच करनी है और क्या वह चालू है।'],
  ['Location','Select the state or union territory and enter the district.','स्थान','राज्य या केंद्र शासित प्रदेश चुनें और ज़िला लिखें।'],
  ['Scale and monitoring','Share the approximate capacity and what measurement records are available.','क्षमता और निगरानी','अनुमानित क्षमता और उपलब्ध माप रिकॉर्ड बताएं।'],
  ['Preliminary Eligibility & Additionality Pre-Check','See what your answers suggest before sharing contact details.','पात्रता और अतिरिक्तता की शुरुआती जाँच','संपर्क जानकारी देने से पहले शुरुआती नतीजा देखें।'],
  ['Your role and goals','Tell us how you’re involved and what you want to achieve.','आपकी भूमिका और लक्ष्य','अपनी भूमिका और उद्देश्य बताएं।'],
  ['Contact details and consent','Provide a way for the project team to respond to this enquiry.','संपर्क जानकारी और सहमति','अपनी पूछताछ का जवाब पाने के लिए संपर्क जानकारी दें।'],
  ['Review & submit','Check the summary before sending it for technical review.','देखें और भेजें','तकनीकी समीक्षा के लिए भेजने से पहले जानकारी जाँचें।'],
];

const preChecks = {
  priority: ['High Fit — Fast-Track Grouped Pool','This asset type and operating stage are a starting point for priority screening. We still need to check carbon rights, the methodology, prior consideration and monitoring evidence.','उच्च प्राथमिकता — त्वरित समूह की शुरुआती जाँच','परिसंपत्ति का प्रकार और स्थिति शुरुआती समूह जाँच के लिए उपयोगी हैं। अधिकार, पद्धति, पहले से विचार और निगरानी प्रमाण की समीक्षा अभी बाकी है।'],
  review: ['Prior Consideration / Additionality Review Needed','Already-operating assets need evidence of prior consideration where required. Standard grid-connected rooftop solar typically does not qualify on its own. Share the activity dates and records so we can check the relevant method.','पहले से विचार और अतिरिक्तता की समीक्षा आवश्यक','चालू परिसंपत्तियों के लिए जहाँ ज़रूरी है, पहले से विचार का प्रमाण चाहिए। सामान्य ग्रिड से जुड़ा रूफटॉप सोलर अपने आप पात्र नहीं होता। गतिविधि की तारीखें और रिकॉर्ड दें।'],
  screen: ['Methodology and Grouped Scale Review Needed','We’ll check whether the programme covers the activity, what the baseline would be and whether there are similar assets to group.','पद्धति और समूह के आकार की समीक्षा आवश्यक','देखेंगे कि कार्यक्रम गतिविधि को शामिल करता है या नहीं, उसकी बेसलाइन क्या होगी और उसे समान परिसंपत्तियों से जोड़ा जा सकता है या नहीं।'],
};

const goals = [
  ['Check pathway eligibility','Check pathway eligibility','पात्रता जानना'],
  ['Join a grouped project','Join a grouped project','समूह परियोजना में शामिल होना'],
  ['Partner before commissioning','Partner before commissioning','कमीशनिंग से पहले साझेदारी'],
  ['Plan monitoring and evidence','Plan monitoring and evidence','निगरानी और प्रमाण की योजना'],
  ['Not sure — help me identify an opportunity','Not sure — help me identify an opportunity','अभी तय नहीं'],
];

export function assessmentFields(data,step,hindi,states) {
  const t=(english,translation)=>localize(hindi,english,translation);
  const input=(name,title,type='text',attrs='')=>`<label>${title}<input name="${name}" type="${type}" value="${escape(data[name])}" ${attrs}></label>`;
  const select=(name,title,options,required = true)=>`<label>${title}<select name="${name}" ${required?'required':''}>
    <option value="">${t('Choose one','चुनें')}</option>${options.map(([value,english,translation])=>`<option value="${escape(value)}"${data[name]===value?' selected':''}>${escape(hindi&&translation?translation:english)}</option>`).join('')}</select></label>`;
  const plain = options=>options.map(value=>[value,value]);

  switch(step) {
    case 0:
      return `<div class="form-grid">${select('asset_type',t('Asset / pathway type','परिसंपत्ति या गतिविधि का प्रकार'),assetTypes)}
        ${select('operational_status',t('Operational status','संचालन की स्थिति'),operatingStages)}</div>`;
    case 1:
      return `<div class="form-grid">${select('state',t('State or union territory','राज्य या केंद्र शासित प्रदेश'),plain(states))}
        ${input('district',t('District','ज़िला'),'text','required maxlength="240"')}
        ${input('village',t('Village or city (optional)','गाँव या शहर (वैकल्पिक)'))}
        ${input('location',t('Approximate location (optional)','लगभग स्थान (वैकल्पिक)'))}</div>`;
    case 2:
      return `<div class="form-grid">${input('capacity',t('Asset scale or capacity','परिसंपत्ति की क्षमता'),'text','required maxlength="240"')}
        ${select('telemetry_readiness',t('Telemetry or monitoring available','उपलब्ध टेलीमेट्री या निगरानी'),telemetryOptions)}</div>
        <p class="field-hint">${t('Include units if known, such as tonnes per day, boiler steam output, hectares or number of vehicles. Enter “Not yet known” if you are still planning.','यदि पता है तो इकाई लिखें, जैसे टन प्रति दिन, बॉयलर की भाप क्षमता, हेक्टेयर या वाहनों की संख्या। यदि अभी पता नहीं है तो लिखें।')}</p>
        <details class="audit-method-detail"><summary>${t('Add optional land and asset details','ज़मीन और परिसंपत्ति की वैकल्पिक जानकारी जोड़ें')}</summary><div class="form-grid">
        ${input('area',t('Approximate land area','ज़मीन का अनुमानित क्षेत्रफल'),'number','min="0" step="any"')}
        ${select('unit',t('Area unit','क्षेत्रफल की इकाई'),plain(areaUnits),false)}
        ${input('ownership',t('Rights to the land or asset','ज़मीन या परिसंपत्ति पर अधिकार'))}
        ${input('land_use',t('Current land use','मौजूदा भूमि उपयोग'))}
        ${input('land_records',t('Available land or asset records','उपलब्ध ज़मीन या परिसंपत्ति रिकॉर्ड'))}
        ${input('other_project',t('Existing carbon project participation','मौजूदा कार्बन परियोजना में भागीदारी'))}
        ${input('vegetation',t('Existing vegetation or practice','मौजूदा वनस्पति या तरीका'))}
        ${input('proposed_activity',t('Proposed activity','प्रस्तावित गतिविधि'))}
        ${input('duration',t('Project duration (years)','परियोजना अवधि (वर्ष)'),'number','min="0" step="any"')}
        </div></details>`;
    case 3: {
      const result=preliminaryFit(data.asset_type,data.operational_status);
      const [title,body,hiTitle,hiBody]=preChecks[result];
      return `<div class="market-callout intake-precheck" data-fit="${result}"><h3>${t(title,hiTitle)}</h3><p>${t(body,hiBody)}</p>
        <p><strong>${t('Preliminary only. The pre-check does not determine eligibility or forecast issuance.','यह केवल शुरुआती जाँच है। इससे पात्रता या जारी होने वाले क्रेडिट तय नहीं होते।')}</strong></p></div>`;
    }
    case 4:
      return `<div class="form-grid">${select('applicant_role',t('Applicant role','आवेदक की भूमिका'),applicantRoles)}
        ${select('interest',t('Primary goal','मुख्य उद्देश्य'),goals)}
        <div class="field-full"><label>${t('Project notes (optional)','परियोजना पर टिप्पणी (वैकल्पिक)')}<textarea name="notes" rows="4" maxlength="1800">${escape(data.notes)}</textarea></label></div></div>`;
    case 5:
      return `<div class="form-grid">${input('full_name',t('Full name','पूरा नाम'),'text','required autocomplete="name" maxlength="240"')}
        ${input('phone',t('Mobile number','मोबाइल नंबर'),'tel','required autocomplete="tel" maxlength="21"')}
        ${input('email',t('Email address','ईमेल पता'),'email','required autocomplete="email" maxlength="240"')}</div>
        <p class="intake-consent-title"><strong>${t('DPDP Act 2023 consent','DPDP अधिनियम 2023 के तहत सहमति')}</strong></p>
        <label class="consent"><input type="checkbox" name="consent"${data.consent?' checked':''} required>
          <span>${t('I consent to SegueCarbonCredits using my contact and project details to review this enquiry and contact me about it.','मैं SegueCarbonCredits को इस पूछताछ की समीक्षा करने और इस बारे में मुझसे संपर्क करने के लिए मेरी संपर्क और परियोजना जानकारी उपयोग करने की अनुमति देता/देती हूँ।')}</span></label>
        <p class="field-hint">${t('Read the ','पढ़ें ')}<a data-link href="/privacy">${t('Privacy Policy','गोपनीयता नीति')}</a>${t('. To withdraw consent, ', '। सहमति वापस लेने के लिए ')}<a data-link href="/contact">${t('contact us','हमसे संपर्क करें')}</a>${t('. Do not share identity numbers or bank details.','। पहचान संख्या या बैंक विवरण साझा न करें।')}</p>
        <div class="honeypot" aria-hidden="true">${input('website','Leave blank','text','tabindex="-1" autocomplete="off"')}</div>`;
    default: {
      const summary = [
        [t('Asset','परिसंपत्ति'),optionLabel(assetTypes,data.asset_type,hindi)],
        [t('Operating status','संचालन की स्थिति'),optionLabel(operatingStages,data.operational_status,hindi)],
        [t('Location','स्थान'),[data.village,data.district,data.state,data.country].filter(Boolean).join(', ')],
        [t('Approximate location','लगभग स्थान'),data.location],
        [t('Capacity','क्षमता'),data.capacity],
        [t('Monitoring','निगरानी'),optionLabel(telemetryOptions,data.telemetry_readiness,hindi)],
        [t('Land area','भूमि का क्षेत्रफल'),data.area&&[data.area,data.unit].filter(Boolean).join(' ')],
        [t('Rights','अधिकार'),data.ownership],[t('Land use','भूमि उपयोग'),data.land_use],
        [t('Asset records','परिसंपत्ति रिकॉर्ड'),data.land_records],[t('Existing project','मौजूदा परियोजना'),data.other_project],
        [t('Existing practice','मौजूदा तरीका'),data.vegetation],[t('Proposed activity','प्रस्तावित गतिविधि'),data.proposed_activity],
        [t('Duration (years)','अवधि (वर्ष)'),data.duration],
        [t('Role','भूमिका'),optionLabel(applicantRoles,data.applicant_role,hindi)],
        [t('Goal','लक्ष्य'),optionLabel(goals,data.interest,hindi)],
        [t('Name','नाम'),data.full_name],[t('Mobile','मोबाइल'),data.phone],[t('Email','ईमेल'),data.email],
        [t('Notes','टिप्पणी'),data.notes],
      ];
      return `<div class="review-box"><b>${t('Your enquiry summary','आपकी जानकारी')}</b><div>${summary.filter(([,value])=>value).map(([name,value])=>`<span>${escape(name)}</span><b>${escape(value)}</b>`).join('')}</div></div>
        <p class="field-hint">${t('You gave consent in Step 6. Go back if you need to change your contact details or consent.','आपने चरण 6 में सहमति दी। संपर्क जानकारी या सहमति बदलने के लिए वापस जाएँ।')}</p>`;
    }
  }
}
