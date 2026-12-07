import { revenueModel } from './market.js';

export const businessStages = [
  ['Asset intake', 'Screen the asset before committing capital.', 'Describe the resource, stage and rights. OEM and EPC installers can identify start-date requirements and plan monitoring before commissioning.', 'field', 'Asset type', 'Operating stage', 'Carbon rights'],
  ['Group formation', 'Group similar assets under an applicable method.', 'Confirm methodology fit, activity boundaries and eligibility criteria for units that join the group. Agree roles and credit rights in writing.', 'screen', 'Methodology', 'Group criteria', 'Written terms'],
  ['Digital MRV', 'Build a traceable record for every unit.', 'Prepare a baseline and collect meter readings, IoT telemetry, site records or satellite evidence as allowed by the methodology.', 'soil', 'Meter records', 'Remote evidence', 'Baseline'],
  ['Validation & verification', 'Independent bodies check the design and monitored outcomes.', 'The accredited body reviews the records against the methodology and reports findings under the programme.', 'review', 'Design review', 'Monitoring', 'Independent check'],
  ['Credit issuance', 'The programme decides whether to issue credits.', 'Eligible and verified outcomes may result in issued units. Quantity and vintage come from the programme issuance record.', 'credits', 'Verified outcome', 'Vintage', 'Registry record'],
  ['Permitted market route', 'Follow the rules that govern the issued credits.', 'Domestic CCCs follow the applicable CERC trading rules. Voluntary credits follow the relevant programme and transfer terms.', 'network', 'Credit type', 'Market route', 'Evidence'],
  ['Revenue share', 'Allocate the agreed share of issued credits.', revenueModel, 'value', 'Credit allocation', 'Project costs', 'Owner share'],
];

export const lifecycle = [
  ['Project identification','field','Describe the activity, place and resource.','Resource owner, Segue','Location, rights, current use','Unclear control over land or assets','Check whether the idea merits screening.'],
  ['Eligibility screening','screen','Compare the activity with programme scopes and check for obvious gaps.','Owner, Segue, technical adviser','Rights evidence, activity history','Incomplete records or conflicting claims','Shortlist a methodology for review.'],
  ['Methodology selection','screen','Choose the accounting and monitoring rules for the actual activity.','Project developer, methodology specialist','Activity design, project boundaries','Published methods have narrow scopes','Define the baseline study.'],
  ['Baseline assessment','soil','Document what would likely happen without the project.','Technical specialists, owner','Historical records, survey and sampling data','Uncertainty or unreliable historical inputs','Prepare the project design.'],
  ['Project documentation','review','Write the design, safeguards and monitoring plan.','Project developer, owner, stakeholders','Design document, baseline, consultation records','Resolving rights and consultation gaps','Submit the design for validation.'],
  ['Validation','review','An accredited independent body assesses the design.','Accredited validation body','Project design, evidence, responses to findings','Findings may require redesign or more evidence','Seek registration under the programme.'],
  ['Registration','credits','The programme reviews the application and decides whether to register it.','Programme administrator, proponent','Validated design, registration package','Review timelines and requirements vary','Implement the registered activity.'],
  ['Implementation','trees','Carry out the activity and retain a record of changes.','Owner, operators, technical partners','Work records, permits, procurement and practice logs','Operational changes, cost and weather','Record results under the monitoring plan.'],
  ['Monitoring','soil','Collect measurements and records for each reporting period.','Project team, field and data specialists','Metering, field data, monitoring report','Missing readings, equipment or sampling errors','Provide the report for independent verification.'],
  ['Verification','review','An accredited independent body reviews reported outcomes and supporting data.','Accredited verification body','Monitoring report, source data, audit trail','Corrections can change reported quantities','Submit verified results for an issuance decision.'],
  ['Credit issuance','credits','The relevant programme may issue eligible units after its checks.','Programme administrator or registry','Verification outcome, vintage and registry record','Issuance is conditional and quantities can differ from estimates','Review buyer requirements and terms.'],
  ['Trading route and allocation','network','Confirm the permitted market route and apply the written allocation for issued credits.','Project owner, registry and authorized participants','Issuance record, applicable market rules, written rights agreement','No assured buyer, price, or sale','Follow the applicable transfer or exchange process if a transaction proceeds.'],
];

export const explorerChoices = [
  ['04','Soil carbon','soil','Working farmland'],
  ['13','Regenerative agriculture','crop','Working farms and rice systems'],
  ['02','Agroforestry','trees','Farms, orchards and field boundaries'],
  ['01','Afforestation','forest','Suitable non-wetland land with limited tree cover'],
  ['01','Reforestation','restore','Previously forested or degraded eligible land','reforestation'],
  ['03','Mangrove restoration','coast','Suitable degraded mangrove habitat'],
  ['05','Biogas','energy','Manure and suitable organic feedstock'],
  ['06','Methane reduction','gas','Eligible landfill or managed waste sources'],
  ['14','Waste management','waste','Organic waste and landfill facilities'],
  ['07','Renewable energy','renewable','Qualifying generation facilities'],
  ['08','Industrial emission reduction','industry','Industrial facilities with a measurable baseline'],
  ['09','Green hydrogen','renewable','Electrolysis facilities with documented electricity sourcing'],
  ['11','Biochar','char','Sustainably sourced biomass and suitable facilities'],
  ['12','Enhanced rock weathering','rock','Suitable farmland and documented silicate rock sources'],
  ['10','Other eligible activities','screen','Resources with an identifiable activity, boundary and programme scope'],
];

export const measurementSteps = [
  ['Survey the site','field','Locate field boundaries and compare current and historical land use. Satellite imagery can support the survey where the method allows.'],
  ['Measure in the field','soil','Sample soil at prescribed depths and record sample locations. Tree inventory and biomass measurements may be relevant for tree projects.'],
  ['Report the evidence','screen','Bring together measurements, activity records and estimates, with uncertainty and a traceable record of how each figure was produced.'],
  ['Verify independently','review','An independent verifier reviews monitoring results and source records. The selected methodology determines the measurements and how they are checked.'],
];

export const buyerRoles = [
  ['Landowners','Describe the resource, share authorized records and decide whether to proceed.'],
  ['Project developers','Design and manage activities within the selected programme and methodology.'],
  ['Technical partners','Collect evidence, assess feasibility and support monitoring.'],
  ['Verification bodies','Independently review designs or monitored outcomes when authorized by the programme.'],
  ['Registries','Record projects and eligible credits under the relevant programme’s rules.'],
  ['Indian corporate buyers','Review project evidence, permitted use and commercial terms.'],
  ['Eligible participants','Participation and permitted use depend on the relevant market and programme.'],
];

export const landownerSteps = [
  ['Asset and operating status','Choose a sample asset and operating stage.'],
  ['Location','Select a sample state and district.'],
  ['Scale and monitoring','Think about your unit’s capacity and which measurements are available.'],
  ['Preliminary fit','The screen highlights the next technical questions.'],
  ['Role and goal','The real form asks how you’re involved and what you want to achieve.'],
  ['Contact and consent','The real form asks for contact details only at this step.'],
  ['Review and submit','Check your answers before sending an enquiry.'],
];
