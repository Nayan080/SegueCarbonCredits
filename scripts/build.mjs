import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildStoryMotion } from './build-story.mjs';
const root=process.cwd();const dist=resolve(root,'dist');
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});
for(const path of ['index.html','favicon.svg','robots.txt','sitemap.xml','src','public'])await cp(resolve(root,path),resolve(dist,path),{recursive:true,filter:source=>!source.endsWith('.tsx')});
await buildStoryMotion(dist);
const site=(process.env.SITE_URL||'https://your-domain.example').replace(/\/$/,'');
const descriptions={
 '/':'Explore whether Indian farmland, natural resources or sustainable infrastructure could support a carbon credit project.',
 '/learn':'Learn how carbon credits work, what CO2e means and how project eligibility, verification and issuance differ.',
 '/opportunities':'Explore potential afforestation, agroforestry, methane, renewable energy and other carbon project pathways.',
 '/locations':'Explore India by location and understand the current public project directory.',
 '/process':'Understand the project journey from initial screening to methodology, independent verification and potential issuance.',
 '/india-framework':'Read an India-first overview of the Carbon Credit Trading Scheme and current official BEE methodologies.',
 '/buyers':'Understand carbon credit buyers, due diligence, vintage, co-benefits, pricing factors and buyer enquiries.',
 '/services':'Review project screening, documentation guidance, feasibility coordination and buyer facilitation services.',
 '/calculator':'Calculate an illustrative carbon value scenario using your own credit volume, price and cost assumptions.',
 '/assessment':'Submit a preliminary assessment of your land or sustainable infrastructure project in India.',
 '/login':'Sign in to review your private project assessment history and secure document uploads.',
 '/dashboard':'Access your private SegueCarbonCredits assessment references and project updates.',
 '/admin':'Restricted project operations workspace for authorized SegueCarbonCredits staff.',
 '/contact':'Contact SegueCarbonCredits about a project, buyer enquiry, partnership or privacy request.',
 '/privacy':'Read how SegueCarbonCredits handles preliminary project and contact information.',
 '/terms':'Review the terms for SegueCarbonCredits education, preliminary screening and facilitation services.',
 '/disclaimer':'Understand the boundaries of carbon estimates, market assumptions and facilitation services.'
};
descriptions['/about'] = 'How SegueCarbonCredits helps Indian resource owners explore, develop and connect potential carbon projects with buyers.';
const titles={'/':'Discover your carbon potential','/about':'About SegueCarbonCredits','/learn':'Carbon credits, made clear','/opportunities':'Explore project pathways','/locations':'Indian project locations','/process':'Understand the carbon project lifecycle','/india-framework':'India’s CCTS and carbon methodologies','/buyers':'Carbon credit buyers and due diligence','/services':'Carbon project facilitation services','/calculator':'Illustrative carbon value scenario calculator','/assessment':'Preliminary carbon project assessment','/login':'Sign in to your project workspace','/dashboard':'Your private project dashboard','/admin':'Authorized project operations','/contact':'Contact SegueCarbonCredits','/privacy':'Privacy policy','/terms':'Terms of use','/disclaimer':'Carbon estimate and services disclaimer'};
let html=await readFile(resolve(dist,'index.html'),'utf8');
const esc=s=>s.replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
for(const [path,title] of Object.entries(titles)){
 const pageTitle=`${title} · SegueCarbonCredits`,description=descriptions[path];
 let page=html.replace(/<title>.*?<\/title>/,`<title>${esc(pageTitle)}</title>`)
  .replace(/(<meta name="description" content=")[^"]*("\s*\/?>)/,`$1${esc(description)}$2`)
  .replace(/(<meta property="og:title" content=")[^"]*("\s*\/?>)/,`$1${esc(pageTitle)}$2`)
  .replace(/(<meta property="og:description" content=")[^"]*("\s*\/?>)/,`$1${esc(description)}$2`)
  .replace('</head>',`  <link rel="canonical" href="${site}${path}">\n</head>`);
 if(path==='/') await writeFile(resolve(dist,'index.html'),page);
 else {const folder=resolve(dist,path.slice(1));await mkdir(folder,{recursive:true});await writeFile(resolve(folder,'index.html'),page);}
}
for(const name of ['robots.txt','sitemap.xml']){const file=resolve(dist,name);const text=(await readFile(file,'utf8')).replaceAll('https://your-domain.example',site);await writeFile(file,text);}
console.log(`Built static pages with route-specific SEO metadata for ${site}. Vercel deploys the /api serverless functions from the project root.`);
