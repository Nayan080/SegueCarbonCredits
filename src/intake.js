export const assetTypes = [
  ['cbg','Biogas / Compressed Biogas (CBG)'],
  ['biomass','Industrial biomass boiler / fuel switching'],
  ['biochar','Biochar kiln / agri-waste pyrolysis'],
  ['ev','Commercial EV fleet'],
  ['rooftop-solar','Grid-connected rooftop solar'],
  ['farmland','Agricultural land / soil carbon'],
  ['agroforestry','Agroforestry'],
  ['forest','Forest, plantation or land restoration'],
  ['mangrove','Mangrove or coastal restoration'],
  ['livestock','Livestock methane recovery'],
  ['waste','Landfill or waste management'],
  ['renewable','Other renewable generation'],
  ['industrial','Other industrial facility'],
  ['hydrogen','Green hydrogen'],
  ['weathering','Enhanced rock weathering'],
  ['other','Other or not sure'],
];

export const operatingStages = [
  ['planned','Planned / Pre-Commissioning'],
  ['construction','Under Construction'],
  ['new','Already Operating < 1 yr'],
  ['established','Already Operating > 1 yr'],
];

export const telemetryOptions = [
  ['gas','Flow meter or gas telemetry'],
  ['energy','Fuel or energy meter'],
  ['gps','GPS boundary or fleet tracking'],
  ['multiple','Multiple sources with records'],
  ['planned','Monitoring planned'],
  ['unknown','None yet / not sure'],
];

export const applicantRoles = [
  ['asset-owner','Asset Owner'],
  ['installer','OEM / EPC Installer'],
  ['cooperative','FPO / Cooperative'],
  ['msme','Industrial MSME'],
  ['other','Other'],
];

export const assessmentConsentVersion = 'assessment-2026-12';
export const optionLabel = (options,value) => options.find(([key])=>key===value)?.[1];
const priorityAssets = new Set(['cbg','biomass','biochar']);

export function preliminaryFit(asset,stage) {
  if (asset==='rooftop-solar'||stage==='established') return 'review';
  if (priorityAssets.has(asset)&&['planned','construction','new'].includes(stage)) return 'priority';
  return 'screen';
}
