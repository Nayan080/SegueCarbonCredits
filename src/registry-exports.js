import registryData from '../data/india-state-carbon-stats.json' with {type:'json'};

export const registryPaths = {
  csv:'/data/india-state-carbon-stats.csv',
  json:'/data/india-state-carbon-stats.json',
};
export const registryLicence = 'https://creativecommons.org/licenses/by/4.0/';

const csvCell = value => {
  if(value===null||value===undefined)return '';
  const text=typeof value==='object'?JSON.stringify(value):String(value);
  const safe=typeof value==='string'&&/^[\s]*[=+\-@]/u.test(text)?"'"+text:text;
  return /[,"\r\n]/.test(safe)?'"'+safe.replaceAll('"','""')+'"':safe;
};

export function registryCSV(data=registryData) {
  const headers=['stateSlug','stateName','projectCount','registriesBreakdown','topMethodologies',
    'totalSupplyOrIssued','supplyRecords','sampleVerifiedProjects','lastSyncedAt','sources','license'];
  return '\uFEFF'+[headers.join(','),...data.states.map(row=>headers.map(key=>csvCell(row[key]??data.metadata[key])).join(','))].join('\r\n')+'\r\n';
}

export function registryJSON(data=registryData) {
  return JSON.stringify(data,null,2)+'\n';
}
