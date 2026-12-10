import { uiIcon } from './ui-icons.js';
import { htmlText } from './i18n.js';
import { BEE_METHODS_URL } from './project-data.js';

export const CERC_RULES_URL = 'https://cercind.gov.in/regulations/205-Noti.pdf';
const CERC_EXCHANGES_URL = 'https://cercind.gov.in/2026/ROP/453-MP-2026-Ors_231026.pdf';
export const PURO_BIOCHAR_URL = 'https://puro.earth/methodologies/biochar/';
export const PURO_ERW_URL = 'https://puro.earth/methodologies/enhanced-rock-weathering/';
export const VERRA_BIOCHAR_URL = 'https://verra.org/methodologies/vm0044-biochar-utilization-in-soil-and-non-soil-applications/';
export const VERRA_ERW_URL = 'https://verra.org/methodologies/methodology-for-enhanced-rock-weathering-on-agricultural-lands/';
export const GOLD_BIOCHAR_URL = 'https://globalgoals.goldstandard.org/471_paa_m400-16-production-and-application-for-the-removal-of-carbon-via-biochar-parc/';
export const programmeDisclaimer = 'SegueCarbonCredits is not BEE, a registry, a verifier, or an issuing authority.';
export const revenueModel = 'For accepted groups, the proposed zero-upfront platform model uses an illustrative 20%–30% share of issued credits. Exact fees, credit rights and any third-party costs are set out in a written Carbon Rights Assignment Agreement.';
export const oemTrack = 'Equipment manufacturers (OEMs) and engineering, procurement and construction (EPC) installers can include carbon screening before commissioning. We help document prior consideration where required and plan the meters and records a methodology will need.';

export const fastTrack = [
  { id:'05', preset:'cbg', title:'Biogas / Compressed Biogas (CBG)', method:'BEE BM WA03.003 / BM AG04.001', detail:'Meter methane capture and CBG output or document eligible small-farm manure recovery, depending on the method.' },
  { id:'08', preset:'biomass', title:'Industrial Biomass Boilers & Fuel Switching', method:'BEE BM IN02.001 / BM EN01.003', detail:'Use calibrated fuel and energy meters to track an eligible retrofit, fuel switch or biomass heat project.' },
  { id:'11', preset:'biochar', title:'Biochar (Agri-Waste / Parali Pyrolysis)', method:'Puro.earth / Verra VCS', detail:'Document residue sourcing, process records and durable end use for voluntary carbon removal.' },
];

export const verifiedSource = (href,label) => `<a class="exp-text-link" href="${href}" target="_blank" rel="noopener">${htmlText(label)} ${uiIcon('arrow')}</a>`;

export function tradingRules() {
  return `<section class="section shell market-section" id="cerc-trading">
    <h2>${htmlText("How Indian Compliance & Offset Credits Trade (CERC 2026 Rules)")}</h2>
    <div class="audit-editorial">
      <article><h3>${htmlText("Indian Carbon Credit Certificates")}</h3>
        <p>${htmlText("BEE administers the Carbon Credit Trading Scheme (CCTS). Grid Controller of India (Grid-India) serves as the registry for CCC exchange. The 2026 CERC rules distinguish compliance and domestic offset market segments.")}</p>
        <p>${htmlText("Domestic CCC trading uses CERC-registered power exchanges with approval for the applicable product, or another mode expressly permitted by a separate CERC order. IEX, PXIL and HPX have sought CCC product approvals. Verify current approvals and availability before trading. SegueCarbonCredits does not broker private off-exchange CCC trades.")}</p>
        <p>${verifiedSource(CERC_RULES_URL,'CERC 2026 regulations')} · ${verifiedSource(CERC_EXCHANGES_URL,'Exchange petitions')}</p>
      </article>
      <article><h3>${htmlText("International voluntary credit pathways")}</h3>
        <p>${htmlText("Biochar and enhanced rock weathering have no direct match in BEE’s 12 listed offset methodologies. For biochar we screen against Puro.earth, Verra VCS and Gold Standard PARC. For enhanced rock weathering, Puro.earth has a published method and Verra’s proposal is on hold. Programme rules, host-country requirements and duplicate claims still need review.")}</p>
        <p>${verifiedSource(BEE_METHODS_URL,'BEE methods')} · ${verifiedSource(PURO_BIOCHAR_URL,'Puro biochar')} · ${verifiedSource(PURO_ERW_URL,'Puro weathering')} · ${verifiedSource(VERRA_BIOCHAR_URL,'Verra biochar')} · ${verifiedSource(VERRA_ERW_URL,'Verra weathering status')} · ${verifiedSource(GOLD_BIOCHAR_URL,'Gold Standard PARC')}</p>
      </article>
    </div>
  </section>`;
}

export function eligibilityRules({showHeading = true} = {}) {
  const rules = [
    ['Additionality','Existing trees or plantations usually need an eligible new activity. Standard grid-connected rooftop solar typically does not qualify on its own. Check the method and evidence of an outcome beyond business as usual.'],
    ['Prior consideration','Record carbon-credit intent before installation or commissioning where the programme requires it. The OEM/EPC track helps plan the evidence early. Check the programme’s specific notice and start-date rules.'],
    ['Grouped scale','A standalone verification budget of ₹25L–₹80L is an illustrative planning range. Pooling 20–100+ similar assets can spread eligible audit costs. Actual group size, scope and quotes vary.'],
  ];
  return `<aside class="market-callout market-eligibility">${showHeading?`<h2>${htmlText("3 Key Eligibility Rules (Read Before Applying)")}</h2>`:''}
    <ol>${rules.map(([title,copy])=>`<li><strong>${htmlText(title)}</strong><p>${htmlText(copy)}</p></li>`).join('')}</ol></aside>`;
}
