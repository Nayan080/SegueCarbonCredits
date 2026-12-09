import registry from '../data/india-state-carbon-stats.json' with {type:'json'};
import { stateSlugForPath,stateStructuredData } from './market-tools.js';
import { faqStructured } from './compliance-guides.js';
import { bilingual,toolText } from './tools-copy.js';
import { registryLicence,registryPaths } from './registry-exports.js';

export const structuredDataJSON = value => JSON.stringify(value).replace(/</g,'\\u003c');

export function pageStructuredData(path,site) {
  const state=stateSlugForPath(path);
  if(state)return stateStructuredData(state,site);
  const context={'@context':'https://schema.org'};
  const url=site?new URL(path,site).href:undefined;
  if(path==='/calculators')return {
    ...context,'@type':'SoftwareApplication',name:toolText('calculators'),description:toolText('calculatorIntro'),
    url,applicationCategory:'BusinessApplication',operatingSystem:'Web browser',isAccessibleForFree:true,
    offers:{'@type':'Offer',price:0,priceCurrency:'INR'},publisher:{'@type':'Organization',name:'SegueCarbonCredits'},
  };
  if(path==='/locations')return {
    ...context,'@type':'Dataset',name:bilingual(['India state-wise carbon project records','भारत में राज्यवार कार्बन परियोजना रिकॉर्ड']),
    description:toolText('attribution'),url,license:registryLicence,
    creator:{'@type':'Organization',name:'SegueCarbonCredits'},spatialCoverage:{'@type':'Country',name:'India'},
    citation:registry.metadata.sources,dateModified:registry.metadata.lastSyncedAt??undefined,
    distribution:site?Object.entries(registryPaths).map(([format,path])=>({'@type':'DataDownload',
      encodingFormat:format==='csv'?'text/csv':'application/json',contentUrl:new URL(path,site).href})):undefined,
  };
  return faqStructured(path);
}
