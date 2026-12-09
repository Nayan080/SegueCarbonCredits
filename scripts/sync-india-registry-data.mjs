import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { fetchIndiaProjects } from '../lib/carbonmark-source.js';
import { groupBy, normalizeProject, publicProjects } from '../src/carbonmark.js';
import { stateNames, stateSlug } from '../src/india-states.js';

const data=new URL('../data/',import.meta.url);
const raw=new URL('raw/',data);
const syncedAt=new Date().toISOString();
const projects=new Map();
const sources=new Set();
let live=[];
let carbonmarkFetchedAt=null;

function parseCsv(csv) {
  const rows=[];
  let row=[], cell='', quoted=false;
  for (let i=0;i<csv.length;i++) {
    const char=csv[i];
    if(char==='"' && quoted && csv[i+1]==='"') {cell+='"';i++;}
    else if(char==='"') quoted=!quoted;
    else if(!quoted && (char===','||char==='\n')) {
      row.push(cell.replace(/\r$/,''));cell='';
      if(char==='\n'){rows.push(row);row=[];}
    } else cell+=char;
  }
  if(quoted) throw new Error('Unclosed CSV quote');
  if(row.length||cell)rows.push([...row,cell]);
  const normalize=header=>header.toLowerCase().replace(/[^a-z0-9]/g,'');
  const headers=(rows.shift()||[]).map(normalize);
  return rows.filter(row=>row.some(Boolean)).map(row=>Object.fromEntries(headers.map((header,index)=>[header,row[index]])));
}

if(!process.argv.includes('--local-only')) {
  try { live=await fetchIndiaProjects(); } catch(error) { console.warn('Carbonmark unavailable:',error.message); }
  if(live.length) {
    carbonmarkFetchedAt=syncedAt;
    sources.add(publicProjects);
    for(const row of live) projects.set(row.key,row);
    await writeFile(new URL('carbonmark-india-snapshot.json',data),JSON.stringify({lastSyncedAt:syncedAt,projects:live},null,2)+'\n');
  } else {
    const previous=JSON.parse(await readFile(new URL('carbonmark-india-snapshot.json',data),'utf8'));
    if(previous.projects.length) {
      carbonmarkFetchedAt=previous.lastSyncedAt;
      sources.add(publicProjects);
      for(const row of previous.projects) projects.set(row.key,row);
    }
  }
}

const files=await readdir(raw).catch(error=>{if(error.code==='ENOENT')return [];throw error;});
for(const name of files.sort()) {
  const format=extname(name).toLowerCase();
  if(!['.csv','.json'].includes(format))continue;
  const contents=await readFile(new URL(encodeURIComponent(name),raw),'utf8');
  const parsed=format==='.csv'?parseCsv(contents):JSON.parse(contents);
  let imported=0;
  for(const row of Array.isArray(parsed)?parsed:parsed.items??[]) {
    const id=String(row.projectID??row.projectid??row.id??'').trim();
    const registry=/verra|vcs/i.test(row.registry||name)?'VCS':/gold[ -]?standard|^gs$/i.test(row.registry||name)?'GS':row.registry;
    const key=row.key||(/^[A-Z]+-/.test(id)?id:`${registry}-${id}`);
    if(!registry||!id&&!row.key)continue;
    const method=row.methodology??row.methodologycode??row.methodologyid;
    const project=normalizeProject({...row,registry,key,projectID:id.replace(/^[A-Z]+-/i,'')||undefined,
      country:row.country, state:row.state??row.statename??row.projectstate,
      name:row.name??row.projectname??row.projecttitle,
      url:row.url??row.registryurl??row.projecturl,
      methodologies:row.methodologies??(method?[{id:method}]:[]),
      stats:{totalSupply:row.totalSupply??row.totalsupply},
    });
    if(project?.country.toLowerCase()!=='india')continue;
    const prior=projects.get(project.key);
    projects.set(project.key,{...project,state:project.state||prior?.state||null,url:project.url||prior?.url||null,
      methodologies:[...new Set([...project.methodologies,...(prior?.methodologies||[])])],supply:prior?.supply??project.supply});
    imported++;
  }
  if(imported) sources.add(`Registry export: ${basename(name)}`);
}

if(!projects.size) {
  console.warn('No verified records available. The existing snapshots were kept.');
  process.exitCode=1;
} else {
  const grouped=groupBy([...projects.values()].filter(row=>row.state),row=>stateSlug(row.state));
  const count=items=>Object.fromEntries([...groupBy(items,item=>item)].map(([key,values])=>[key,values.length]));
  const states=[...stateNames].map(([slug,stateName])=>{
    const rows=grouped.get(slug)||[];
    const totals=rows.filter(row=>row.supply!==null);
    return {stateSlug:slug,stateName,projectCount:rows.length,registriesBreakdown:count(rows.map(row=>row.registry)),
      topMethodologies:count(rows.flatMap(row=>row.methodologies)),
      totalSupplyOrIssued:totals.length?totals.reduce((sum,row)=>sum+row.supply,0):null,supplyRecords:totals.length,
      sampleVerifiedProjects:rows.filter(row=>row.url&&['VCS','GS'].includes(row.registry)).slice(0,5).map(({key,name,url,registry})=>({key,name,url,registry})),
      projects:rows.map(({registry,methodologies})=>({registry,methodologies}))};
  });
  const metadata={lastSyncedAt:syncedAt,carbonmarkFetchedAt,sources:[...sources],license:'CC BY 4.0 (derived summary)',unassignedProjects:[...projects.values()].filter(row=>!row.state).length};
  await mkdir(data,{recursive:true});
  await writeFile(new URL('india-state-carbon-stats.json',data),JSON.stringify({metadata,states},null,2)+'\n');
  console.log(`Synced ${projects.size} projects. ${metadata.unassignedProjects} could not be assigned to a state.`);
}
