import snapshot from '../data/carbonmark-india-snapshot.json' with {type:'json'};
import { chooseMarketData, marketSummary, referenceExchangeRate } from '../src/carbonmark.js';
import { fetchCategories, fetchIndiaProjects, findCarbonmarkProject } from '../lib/carbonmark-source.js';

let cached;
let pending;
let retryAfter=0;
const lifetime=1800000;
export async function indiaFeed() {
  if (cached?.expiresAt>Date.now()) return cached;
  if (retryAfter>Date.now()) return null;
  if (!pending) pending=fetchIndiaProjects().then(projects=>{
    if (!projects.length) throw new Error('Empty Carbonmark feed');
    return cached={projects,fetchedAt:new Date().toISOString(),expiresAt:Date.now()+lifetime};
  }).catch(()=>{retryAfter=Date.now()+60000;return null;}).finally(()=>{pending=null;});
  return pending;
}

export default async function handler(req,res) {
  if (req.method!=='GET') return res.writeHead(405,{Allow:'GET'}).end();
  const params=new URL(req.url,'http://localhost').searchParams;
  const category=params.get('category')?.trim() || '';
  const key=params.get('project')?.trim().toUpperCase() || '';
  if (category.length>100 || (key && !/^(VCS|GS)-\d{1,12}$/.test(key))) {
    return res.writeHead(400,{'Content-Type':'application/json'}).end(JSON.stringify({error:'Choose a valid category or enter a Verra or Gold Standard project ID.'}));
  }
  const [live,categories]=await Promise.all([indiaFeed(),fetchCategories().catch(()=>[])]);
  const cachedSnapshot=cached?.projects.length?{projects:cached.projects,lastSyncedAt:cached.fetchedAt}:snapshot;
  const data=chooseMarketData(live,cachedSnapshot);
  const summary=marketSummary(data.projects,referenceExchangeRate(process.env.USD_TO_INR),category,data.fetchedAt,data.isFallback);
  if (key) {
    summary.project=data.projects.find(row=>row.key===key) || null;
    summary.lookupStatus=summary.project?(data.isFallback?'snapshot':'live'):'unavailable';
    if (!summary.project) {
      try { summary.project=await findCarbonmarkProject(key); summary.lookupStatus=summary.project?'live':'no-match'; } catch {}
    }
  }
  res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':key?'no-store':data.isFallback?'public, s-maxage=60':'public, s-maxage=1800, stale-while-revalidate=3600'});
  const availableCategories=categories.length?categories:[...new Set(data.projects.map(project=>project.category).filter(Boolean))].sort();
  res.end(JSON.stringify({...summary,categories:availableCategories}));
}
