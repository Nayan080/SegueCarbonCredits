export const embedNames=['benchmarks','calculator'];

export function embedRoute(path) {
  const match=path.match(/^\/embed\/(benchmarks|calculator)(?:\/index\.html)?\/?$/);
  return match?.[1]??null;
}

export function readEmbedSettings(query) {
  const params=new URLSearchParams(query);
  return {lang:params.get('lang')==='en'?'en':'hi',theme:params.get('theme')==='dark'?'dark':'light'};
}

export function embedURL(origin,name,settings) {
  if(!embedNames.includes(name))throw new Error('Unknown widget');
  const url=new URL('/embed/'+name,origin);
  const clean=readEmbedSettings(new URLSearchParams(settings));
  url.search=new URLSearchParams(clean).toString();
  return url.href;
}
