import { summaryLabel } from './ui-icons.js';
import { locale } from './i18n.js';
import { esc } from './markup.js';
import { bilingual,toolHtml as h } from './tools-copy.js';
import { BEE_FRAMEWORK_URL } from './project-data.js';

const reviewed='2026-12-09';
const guides=[
  {
    id:'india-trading',
    title:['BEE CCTS and CERC exchange rules','BEE CCTS और CERC के एक्सचेंज नियम'],
    paragraphs:[
      ['BEE administers the Carbon Credit Trading Scheme (CCTS). Grid-India maintains the registry for Indian Carbon Credit Certificates (CCCs). Confirm whether the activity falls under the compliance or offset mechanism before assuming it produces CCCs.','BEE कार्बन क्रेडिट ट्रेडिंग स्कीम (CCTS) का संचालन करता है। Grid-India भारतीय कार्बन क्रेडिट प्रमाणपत्रों (CCC) की रजिस्ट्री संभालता है। CCC मिलने की धारणा बनाने से पहले जाँचें कि गतिविधि अनुपालन या ऑफ़सेट व्यवस्था के तहत आती है।'],
      ['For IEX, PXIL or HPX, confirm the specific CCC product approval and the exchange’s current trading notice. The 2026 CERC rules allow trading on registered power exchanges subject to approval, or through another mode expressly authorized by CERC.','IEX, PXIL या HPX पर व्यापार से पहले संबंधित CCC उत्पाद की मंज़ूरी और एक्सचेंज की मौजूदा सूचना जाँचें। CERC के 2026 नियम मंज़ूरी वाले पंजीकृत पावर एक्सचेंजों या CERC की स्पष्ट अनुमति वाले दूसरे माध्यम से व्यापार की इजाज़त देते हैं।'],
    ],
    question:['Can a voluntary credit be used as an Indian CCC?','क्या स्वैच्छिक क्रेडिट को भारतीय CCC की तरह इस्तेमाल कर सकते हैं?'],
    answer:['Indian CCCs are issued and tracked under CCTS. Confirm the instrument in the official registry and check the applicable trading route before committing to a purchase.','भारतीय CCC को CCTS के तहत जारी और दर्ज किया जाता है। खरीद की प्रतिबद्धता से पहले आधिकारिक रजिस्ट्री में प्रमाणपत्र और लागू व्यापार माध्यम की पुष्टि करें।'],
    sources:[['Bureau of Energy Efficiency',BEE_FRAMEWORK_URL],['CERC 2026 regulations','https://cercind.gov.in/regulations/205-Noti.pdf'],['CERC exchange proceeding','https://cercind.gov.in/2026/ROP/453-MP-2026-Ors_231026.pdf']],
  },{
    id:'eu-cbam',
    title:['EU CBAM timeline for Indian exporters','भारतीय निर्यातकों के लिए EU CBAM की समय-सीमा'],
    paragraphs:[
      ['1 January 2026 · The definitive phase began. Check whether your goods are covered and work with your EU importer on installation, production and embedded-emissions records.','1 जनवरी 2026 · अंतिम व्यवस्था शुरू हुई। जाँचें कि आपका माल इसके दायरे में है या नहीं। संयंत्र, उत्पादन और माल में निहित उत्सर्जन के रिकॉर्ड पर EU आयातक के साथ काम करें।'],
      ['January 2027 · Accredited verifiers can begin issuing reports in the CBAM Registry. If the declarant uses actual emissions, prepare the supporting records for verification.','जनवरी 2027 · मान्यता प्राप्त सत्यापनकर्ता CBAM रजिस्ट्री में रिपोर्ट जारी करना शुरू कर सकते हैं। अगर घोषणाकर्ता वास्तविक उत्सर्जन का उपयोग करता है, तो सत्यापन के लिए सहायक रिकॉर्ड तैयार रखें।'],
      ['30 September 2027 · The authorised declarant submits the first annual declaration and surrenders the corresponding certificates for 2026 imports.','30 सितंबर 2027 · अधिकृत घोषणाकर्ता 2026 के आयात की पहली सालाना घोषणा जमा करता है और संबंधित प्रमाणपत्र समर्पित करता है।'],
    ],
    question:['Who submits the CBAM declaration?','CBAM घोषणा कौन जमा करता है?'],
    answer:['The authorised EU CBAM declarant submits it. Indian producers can support the declarant by providing production data and, where actual emissions are reported, verified embedded-emissions figures.','अधिकृत EU CBAM घोषणाकर्ता घोषणा जमा करता है। भारतीय उत्पादक उत्पादन के आँकड़े और वास्तविक उत्सर्जन रिपोर्ट करने पर सत्यापित निहित उत्सर्जन के आँकड़े देकर मदद कर सकते हैं।'],
    sources:[['European Commission · CBAM timeline','https://ec.europa.eu/newsroom/taxud/items/952146/en'],['European Commission · verification','https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism/cbam-verification_en']],
  },{
    id:'additionality',
    title:['Additionality and prior consideration','अतिरिक्तता और पूर्व विचार'],
    paragraphs:[
      ['Additionality asks whether the project’s reductions or removals would have happened without the incentive considered by the applicable programme. The test depends on the methodology and may examine legal requirements, common practice or financial barriers.','अतिरिक्तता की जाँच में पूछा जाता है कि लागू कार्यक्रम के प्रोत्साहन के बिना भी उत्सर्जन में कमी या कार्बन हटाव होता या नहीं। पद्धति के अनुसार कानूनी आवश्यकताएँ, प्रचलित व्यवहार या वित्तीय बाधाएँ देखी जा सकती हैं।'],
      ['Prior consideration is about timing and evidence. Keep dated feasibility notes, investment approvals and contracts showing when carbon finance was considered. Check the programme’s start date and deadlines before commissioning.','पूर्व विचार में समय और प्रमाण देखे जाते हैं। कार्बन वित्त पर कब विचार किया गया, यह बताने वाले व्यवहार्यता नोट, निवेश मंज़ूरी और अनुबंध तारीख़ सहित रखें। संयंत्र चालू करने से पहले कार्यक्रम की आरंभ तिथि और समय-सीमा जाँचें।'],
    ],
    question:['Can a plant that is already operating qualify?','क्या पहले से चालू संयंत्र पात्र हो सकता है?'],
    answer:['Eligibility depends on the applicable programme and methodology. Review start-date rules, prior consideration evidence and baseline records before estimating credits.','पात्रता लागू कार्यक्रम और पद्धति पर निर्भर करती है। क्रेडिट का अनुमान लगाने से पहले आरंभ तिथि के नियम, पूर्व विचार के प्रमाण और आधारभूत रिकॉर्ड जाँचें।'],
    sources:[['BEE · detailed offset procedure','https://www.beeindia.gov.in/sites/default/files/Detailed%20Procedure%20for%20Offset%20Mechanism_CCTS.pdf'],['BEE · methodologies','https://www.beeindia.gov.in/view_content.php?lang=1&lid=571']],
  },{
    id:'green-credit',
    title:['MoEFCC Green Credits and carbon credits','MoEFCC ग्रीन क्रेडिट और कार्बन क्रेडिट'],
    paragraphs:[
      ['The Green Credit Programme rewards eligible environmental activities under its own rules. For the revised tree-plantation methodology on designated degraded forest land, claims require at least five years of restoration activity and at least 40% canopy density.','ग्रीन क्रेडिट कार्यक्रम अपने नियमों के तहत पात्र पर्यावरणीय गतिविधियों को प्रोत्साहित करता है। निर्धारित अवक्रमित वन भूमि पर संशोधित वृक्षारोपण पद्धति के तहत दावा करने के लिए कम से कम पाँच वर्ष का पुनर्स्थापन और कम से कम 40% वृक्ष छत्र घनत्व चाहिए।'],
      ['Carbon crediting quantifies eligible greenhouse-gas reductions or removals, typically in tCO₂e. For a project pursuing both programmes, check each programme’s monitoring, rights and claims requirements.','कार्बन क्रेडिट में पात्र ग्रीनहाउस गैस कटौती या हटाव को आम तौर पर tCO₂e में मापा जाता है। दोनों कार्यक्रमों में भाग लेने पर निगरानी, अधिकार और दावों की शर्तें अलग-अलग जाँचें।'],
    ],
    question:['Does a Green Credit establish a tonne of carbon removal?','क्या एक ग्रीन क्रेडिट एक टन कार्बन हटाने का प्रमाण है?'],
    answer:['The tree-plantation methodology awards Green Credits under restoration criteria. Carbon removals require separate measurement and verification under an applicable carbon methodology.','वृक्षारोपण पद्धति में ग्रीन क्रेडिट पुनर्स्थापन के मानदंडों के अनुसार मिलते हैं। कार्बन हटाव के लिए लागू कार्बन पद्धति के तहत अलग मापन और सत्यापन चाहिए।'],
    sources:[['MoEFCC · revised tree-plantation methodology','https://egazette.gov.in/WriteReadData/2025/265796.pdf'],['Green Credit Programme · FAQ','https://www.moefcc-gcp.in/faq']],
  },
];

const offerFAQ=[
  {question:['What does an offer review establish?','ऑफ़र की समीक्षा से क्या पता चलता है?'],
    answer:['It highlights issues to check against registry records and indicative asking prices. Confirm the seller’s rights, credit status and contract terms before committing.','इसमें रजिस्ट्री रिकॉर्ड और सांकेतिक माँग कीमतों से जाँचे जाने वाले मुद्दे सामने आते हैं। सहमति देने से पहले विक्रेता के अधिकार, क्रेडिट की स्थिति और अनुबंध की शर्तें जाँचें।']},
  {question:['Can I compare an Indian CCC offer with a voluntary benchmark?','क्या भारतीय CCC की कीमत की तुलना स्वैच्छिक संदर्भ मूल्य से कर सकते हैं?'],
    answer:['The benchmark reflects voluntary listings. Check Indian CCC pricing and trading eligibility through the applicable CERC-authorised route.','संदर्भ मूल्य स्वैच्छिक लिस्टिंग पर आधारित है। भारतीय CCC की कीमत और व्यापार पात्रता लागू CERC-अनुमत माध्यम से जाँचें।']},
];

function faqEntries(items) {
  return items.map(({question,answer})=>({name:bilingual(question),text:bilingual(answer)}));
}

export function faqStructured(path) {
  const entries=path==='/guides'?guides:path==='/verify-offer'?offerFAQ:null;
  return entries?{'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqEntries(entries)
    .map(({name,text})=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}:null;
}

export function offerQuestions() {
  return `<section class="shell tool-shell tool-faq"><h2>${h('faq')}</h2>
    ${faqEntries(offerFAQ).map(({name,text})=>`<details>${summaryLabel(esc(name))}<p>${esc(text)}</p></details>`).join('')}</section>`;
}

export function guidesPage() {
  const date=new Intl.DateTimeFormat(locale==='en'?'en-IN':locale,{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(reviewed));
  return `<main class="exp-route tool-page"><section class="shell audit-page-intro audit-standalone">
    <h1>${h('guides')}</h1><p>${h('guidesIntro')}</p></section><div class="shell tool-shell guide-list">
      <nav class="tool-tabs" aria-label="${h('guides')}">${guides.map(({id,title})=>`<a href="#${id}">${esc(bilingual(title))}</a>`).join('')}</nav>
      ${guides.map(({id,title,paragraphs,question,answer,sources})=>`<article id="${id}" class="tool-guide">
        <h2>${esc(bilingual(title))}</h2><p class="market-source">${h('reviewed')} · <time datetime="${reviewed}">${esc(date)}</time></p>
        ${paragraphs.map(paragraph=>`<p>${esc(bilingual(paragraph))}</p>`).join('')}
        <details>${summaryLabel(esc(bilingual(question)))}<p>${esc(bilingual(answer))}</p></details>
        <ul>${sources.map(([name,url])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a></li>`).join('')}</ul>
      </article>`).join('')}
    </div></main>`;
}
