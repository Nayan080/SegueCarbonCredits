const metadata = {
  '/': ['Discover your carbon potential','Explore whether Indian farmland, natural resources or sustainable infrastructure could support a carbon credit project.'],
  '/about': ['About SegueCarbonCredits','See how SegueCarbonCredits helps Indian resource owners explore and develop potential carbon projects.'],
  '/learn': ['Carbon credits, made clear','Learn what a carbon credit represents and how eligibility, verification and issuance differ.'],
  '/measurement': ['How carbon is measured','Learn how carbon projects document baselines, collect records and demonstrate outcomes for verification.'],
  '/opportunities': ['Explore project pathways','Explore potential forestry, agriculture, methane, renewable energy and other carbon project pathways.'],
  '/locations': ['Explore opportunities across India','Choose a state or territory and explore project activities that could be assessed there.'],
  '/process': ['How a carbon project takes shape','Follow the project journey from initial screening to independent verification and potential issuance.'],
  '/india-framework': ['India’s carbon market framework','Read an overview of India’s Carbon Credit Trading Scheme and find official methodology resources.'],
  '/buyers': ['Carbon credit buyers and due diligence','Understand how buyers evaluate credit quality, discuss terms and share their requirements.'],
  '/services': ['Carbon project facilitation services','Review screening, documentation, feasibility coordination and buyer facilitation services.'],
  '/calculator': ['Carbon value scenario calculator','Compare gross proceeds, costs and net value using your own credit volume and price assumptions.'],
  '/assessment': ['Preliminary carbon project assessment','Share preliminary details about your land or sustainable infrastructure project in India.'],
  '/login': ['Sign in to your project workspace','Sign in to track assessments, read project updates and upload documents privately.',true],
  '/dashboard': ['Your private project workspace','Review your private assessment references, project updates and requested documents.',true],
  '/admin': ['Project operations workspace','Access the SegueCarbonCredits operations workspace for authorized staff.',true],
  '/contact': ['Contact SegueCarbonCredits','Contact the team about a project, buyer enquiry, partnership or privacy request.'],
  '/privacy': ['Privacy policy','Read how SegueCarbonCredits handles preliminary project and contact information.'],
  '/terms': ['Terms of use','Review the terms for SegueCarbonCredits education, screening and facilitation services.'],
  '/disclaimer': ['Carbon estimate and services disclaimer','Understand the boundaries of credit estimates, market assumptions and facilitation services.'],
};

export const pagePaths = Object.keys(metadata);
export const pagePath = path => path.replace(/\/+$/, '') || '/';
export const hasPage = path => Object.hasOwn(metadata, pagePath(path));
export const socialImage = '/public/kerala-fields.webp';
export const socialImageAlt = 'Aerial view of cultivated rice fields in Ottappalam, Kerala';

export function pageMetadata(path) {
  const [name,description,noindex = false] = hasPage(path) ? metadata[pagePath(path)]
    : ['Page not found','The requested page could not be found. Return to the SegueCarbonCredits homepage.',true];
  return { title: `${name} · SegueCarbonCredits`, description, noindex };
}
