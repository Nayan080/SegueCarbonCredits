import { stateNames } from './india-states.js';

const metadata = {
  '/': ['Digital MRV and grouped carbon projects','Screen Indian biogas, biomass boiler, biochar and other assets for grouped carbon projects and digital monitoring.'],
  '/about': ['About SegueCarbonCredits','Learn how SegueCarbonCredits approaches grouped-project aggregation, digital monitoring and revenue share in India.'],
  '/learn': ['Carbon credits, made clear','Learn what a carbon credit represents and how eligibility, verification and issuance differ.'],
  '/measurement': ['How carbon is measured','Learn how carbon projects document baselines, collect records and demonstrate outcomes for verification.'],
  '/opportunities': ['Explore project pathways','Explore potential forestry, agriculture, methane, renewable energy and other carbon project pathways.'],
  '/locations': ['Explore opportunities across India','Choose a state or territory and explore project activities that could be assessed there.'],
  '/process': ['How a carbon project takes shape','Follow the project journey from initial screening to independent verification and potential issuance.'],
  '/india-framework': ['India’s carbon market framework','Find CERC’s 2026 credit trading rules, the role of Grid-India and official CCTS offset methodologies.'],
  '/buyers': ['Carbon credit buyers and due diligence','Understand how buyers evaluate credit quality, discuss terms and share their requirements.'],
  '/services': ['Grouped-project aggregation and Digital MRV','Explore early asset screening, grouped crediting, digital monitoring and the OEM and EPC partner track.'],
  '/calculator': ['Carbon value scenario calculator','Compare gross proceeds, costs and net value using your own credit volume and price assumptions.'],
  '/calculators': ['Carbon calculators for India','Estimate annual project impact, Scope 1 and 2 emissions, event footprints and freight emissions.'],
  '/widgets': ['Embeddable carbon market widgets','Add India voluntary market benchmarks or a freight emissions calculator to your website.'],
  '/guides': ['India carbon and compliance guides','Read source-backed guides on CCTS, power exchanges, CBAM, additionality and the Green Credit Programme.'],
  '/embed/benchmarks': ['Voluntary carbon market benchmarks','Indicative voluntary carbon credit asking prices for projects in India.',true],
  '/embed/calculator': ['Freight emissions calculator','Estimate transport emissions for a single shipment leg.',true],
  '/verify-offer': ['Check a carbon credit offer','Review a carbon project ID, voluntary price benchmark and common offer risks before contacting a broker or seller.'],
  '/assessment': ['Preliminary carbon project assessment','Share preliminary details about your land or sustainable infrastructure project in India.'],
  '/login': ['Sign in to your project workspace','Sign in to track assessments, read project updates and upload documents privately.',true],
  '/dashboard': ['Your private project workspace','Review your private assessment references, project updates and requested documents.',true],
  '/admin': ['Project operations workspace','Access the SegueCarbonCredits operations workspace for authorized staff.',true],
  '/contact': ['Contact SegueCarbonCredits','Contact the team about a project, buyer enquiry, partnership or privacy request.'],
  '/privacy': ['Privacy policy','Read how SegueCarbonCredits handles preliminary project and contact information.'],
  '/terms': ['Terms of use','Review the terms for SegueCarbonCredits education, screening and facilitation services.'],
  '/disclaimer': ['Carbon estimate and services disclaimer','Understand the boundaries of credit estimates, market assumptions and facilitation services.'],
};

for (const [slug,name] of stateNames) {
  metadata['/locations/'+slug]=[`Carbon projects in ${name}`,`Browse ${name} carbon registry records, methodology counts and potential project pathways for preliminary assessment.`];
}

export const pagePaths = Object.keys(metadata);
export function pagePath(path) {
  const pathname=path.split(/[?#]/,1)[0]
    .replace(/\/+$/,'')
    .replace(/\/index\.html$/i,'')
    .replace(/\.html$/i,'') || '/';
  return pathname==='/for-buyers'?'/buyers':pathname;
}
export const hasPage = path => Object.hasOwn(metadata, pagePath(path));
export const socialImage = '/public/kerala-fields.webp';
export const socialImageAlt = 'Aerial view of cultivated rice fields in Ottappalam, Kerala';

export function pageMetadata(path, translate = value => value) {
  const normalized=pagePath(path);
  const [name,description,noindex = false] = Object.hasOwn(metadata,normalized) ? metadata[normalized]
    : ['Page not found','The requested page could not be found. Return to the SegueCarbonCredits homepage.',true];
  return { title: `${translate(name)} · SegueCarbonCredits`, description:translate(description), noindex };
}
