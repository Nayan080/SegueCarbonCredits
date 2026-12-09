export const states = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];
export const stateSlug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
export const stateNames = new Map(states.map(name=>[stateSlug(name),name]));

const aliases = new Map([['orissa','Odisha'],['uttaranchal','Uttarakhand'],['pondicherry','Puducherry'],['new-delhi','Delhi'],['nct-of-delhi','Delhi']]);
export function projectState(row) {
  for (const value of [row.state,row.stateName,row.state_name,row.province,row.location?.state,row.location?.properties?.state]) {
    if (typeof value !== 'string') continue;
    const slug = stateSlug(value);
    const state = stateNames.get(slug) || aliases.get(slug);
    if (state) return state;
  }
  // NCR spans several jurisdictions. Require a named state or UT.
  const text = ` ${stateSlug(String(row.name || '')+' '+String(row.description || '')).replaceAll('-', ' ').replace(/\b(?:new )?delhi (?:ncr|national capital region)\b/g,'ncr')} `;
  const matches = new Set();
  for (const [slug,name] of [...stateNames,...aliases]) {
    if (text.includes(` ${slug.replaceAll('-', ' ')} `)) matches.add(name);
  }
  return matches.size === 1 ? [...matches][0] : null;
}
