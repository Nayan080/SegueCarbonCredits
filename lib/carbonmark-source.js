import { normalizeProject } from '../src/carbonmark.js';

const timeout = 6000;
function settings() {
  const token=process.env.CARBONMARK_API_KEY;
  return { origin:token?'https://v20.api.carbonmark.com':'https://api.carbonmark.com', headers:token?{authorization:`Bearer ${token}`}:{} };
}

async function request(path,signal) {
  const {origin,headers}=settings();
  const response=await fetch(origin+path,{headers,signal,redirect:'error'});
  if (response.status===404) return null;
  if (!response.ok) throw new Error(`Carbonmark HTTP ${response.status}`);
  return response.json();
}

export async function fetchIndiaProjects() {
  const signal=AbortSignal.timeout(timeout);
  const pageSize=100;
  const unique=new Map();
  for (let offset=0; offset<5000;) {
    const result=await request(`/carbonProjects?country=India&limit=${pageSize}&offset=${offset}`,signal);
    if (!Array.isArray(result?.items)) throw new Error('Unexpected Carbonmark project response');
    for (const row of result.items) {
      const project=normalizeProject(row);
      if (project?.country.toLowerCase()==='india') unique.set(project.key,project);
    }
    offset+=result.items.length;
    if (Number.isInteger(result.itemsCount) ? offset>=result.itemsCount : result.items.length<pageSize) return [...unique.values()];
    if (!result.items.length) throw new Error('Incomplete Carbonmark feed');
  }
  throw new Error('Carbonmark pagination limit reached');
}

let categories;
export async function fetchCategories() {
  if (categories?.until>Date.now()) return categories.items;
  const result=await request('/categories',AbortSignal.timeout(timeout));
  const items=(Array.isArray(result)?result:result?.items ?? []).map(row=>row?.id).filter(value=>typeof value==='string');
  categories={items,until:Date.now()+1800000};
  return items;
}

export async function findCarbonmarkProject(key) {
  if (!/^(VCS|GS)-\d{1,12}$/.test(key)) return null;
  const response=await request('/carbonProjects/'+encodeURIComponent(key),AbortSignal.timeout(timeout));
  const project=normalizeProject(response);
  return project?.key===key ? project : null;
}
