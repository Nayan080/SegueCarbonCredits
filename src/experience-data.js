export const businessStages = [
  ['Landowner', 'You own land or resources with potential.', 'Start with the location, resource, current use and rights. A preliminary assessment gives us enough context to start a conversation.', 'field', 'Field boundary', 'Resource details', 'Assessment'],
  ['SegueCarbonCredits', 'We help you understand your carbon potential.', 'We review the details, classify the activity and identify pathways and evidence that may merit technical review.', 'screen', 'Location', 'Resource type', 'Pathway screen'],
  ['Technical development', 'We coordinate the technical expertise needed to develop your project.', 'Specialists scope baseline studies, sampling, surveys and documentation for the proposed methodology.', 'soil', 'Soil samples', 'Tree inventory', 'Baseline study'],
  ['Validation & verification', 'Your project follows applicable validation, monitoring and verification requirements.', 'Independent bodies review the design and later check monitored outcomes. The programme reviews evidence under its rules.', 'review', 'Design review', 'Monitoring', 'Independent check'],
  ['Credit issuance', 'Eligible and verified outcomes may result in issued carbon credits.', 'Only the applicable programme or registry can issue units after its requirements are met. Quantity and vintage come from the issuance record.', 'credits', 'Verified outcome', 'Vintage', 'Registry record'],
  ['Buyer connection', 'We help connect projects with potential carbon credit buyers.', 'Indian companies and eligible market participants can review project evidence, intended use and terms before discussing a transaction.', 'network', 'Project evidence', 'Buyer review', 'Commercial terms'],
  ['Landowner value', 'Explore potential economic value while contributing to climate action.', 'Proceeds depend on whether a sale happens and on agreed costs and contract terms. Land management and monitoring can continue after a transaction.', 'value', 'Sale proceeds', 'Project costs', 'Owner share'],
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
  ['Buyer facilitation','network','Share authorized project information and discuss commercial fit.','Project owner, Segue, potential buyers','Registry record, due diligence, proposed terms','No assured buyer, price, or sale','Agree terms and manage transfer if a transaction proceeds.'],
];

export const explorerChoices = [
  ['04','Soil carbon','soil','Working farmland'],
  ['13','Regenerative agriculture','crop','Working farms and rice systems'],
  ['02','Agroforestry','trees','Farms, orchards and field boundaries'],
  ['01','Afforestation','forest','Suitable non-wetland land with limited tree cover'],
  ['01','Reforestation','restore','Previously forested or degraded eligible land'],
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
  ['Choose a resource','Tell us what you own, operate or manage.'],
  ['Enter location and details','Share a state, district and the details available for the resource.'],
  ['Review screening information','The preliminary screen helps identify information gaps and questions for technical review.'],
  ['Explore possible pathways','A specialist can consider whether an applicable method covers the actual activity.'],
  ['Connect with the team','Discuss boundaries, rights, expected effort and next steps.'],
  ['Explore feasibility','Technical feasibility, scope, costs and monitoring need separate review.'],
  ['Track progress','Use the project workspace to follow submitted assessments and requested information.'],
];
