import { htmlText } from './i18n.js';
const svg = (className, content, viewBox = '0 0 600 360') =>
  `<svg class="${className}" viewBox="${viewBox}" aria-hidden="true" focusable="false">${content}</svg>`;

const trace = (d, extra = '') => `<path class="exp-trace ${extra}" pathLength="1" d="${d}"/>`;
const tree = (x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><g class="exp-grow">
  <path d="M0 2v28M0 20l-8-8M0 16l9-9" class="exp-stem"/>
  <path d="M-15 7c-9-6-4-19 4-20C-9-26 10-26 14-14c12 0 17 16 7 22-5 5-13 4-18 3-7 4-15 3-18-4z" class="exp-canopy"/>
  <path d="M-11 1C-16-5-9-13-3-11-2-17 8-17 9-10" class="exp-leaf-light"/>
</g></g>`;
const dot = (x, y, i = 0) => `<circle class="exp-signal" style="--delay:${i * 140}ms" cx="${x}" cy="${y}" r="5"/>`;
const panel = (x, y, width, height) => `<rect class="exp-screen" x="${x}" y="${y}" width="${width}" height="${height}" rx="14"/>`;
const lineSet = (x, y, length = 68) => `<path class="exp-record" d="M${x} ${y}h${length}m-${length} 15h${length * .72}m-${length * .72} 15h${length * .85}"/>`;
const tick = (x, y) => `<circle class="exp-orb" cx="${x}" cy="${y}" r="14"/>${trace(`M${x - 6} ${y}l4 4 8-9`)}`;

function terrain(kind) {
  const forests = ['trees','forest','restore','coast'].includes(kind);
  const coast = kind === 'coast';
  const canopy = kind === 'restore' ? [[152,163,.55],[218,156,.65],[241,197,.56],[302,140,.85],[377,162,1.05]]
    : kind === 'forest' ? [[152,163,.9],[218,156,1],[241,197,.83],[302,140,.77],[377,162,1.05],[427,185,.92],[472,172,.75],[336,208,.9],[291,204,.72],[198,187,.8]]
    : [[152,163,.86],[242,180,.8],[318,151,.85],[377,170,1],[427,185,.86],[472,172,.73]];
  return `<g class="exp-geography">
    <path class="exp-substrate" d="M40 170 332 105l231 69v37l-235 101L40 210Z"/>
    <path class="exp-ground" d="M40 170 332 82l231 92-236 100Z"/>
    <path class="exp-parcel exp-parcel-a" d="M63 171 168 141l151 47-109 42Z"/>
    <path class="exp-parcel exp-parcel-b" d="M183 136 332 93l85 35-139 44Z"/>
    <path class="exp-parcel exp-parcel-c" d="M292 175 429 133l114 44-144 59Z"/>
    <path class="exp-contour" d="M81 175l105 38m-82-46 107 38m-80-47 111 36m-92-41 115 35m-40-48 59 20m-33-27 59 18m-35-26 59 19m-32-27 55 20m-26-27 53 19m-44 66 117-44m-105 52 120-44m-108 52 120-45"/>
    ${coast ? '<path class="exp-water" d="M327 274 563 174v37l-235 100z"/><path class="exp-water-line" d="m366 274 135-55m-44 39 85-35"/>' : ''}
    ${trace('M62 170 169 140l152 47-111 44Z')}
    ${kind === 'crop' ? '<path class="exp-crop-rows" d="m94 174 110 37m-85-47 110 37m-83-45 109 36m53-22 112-37m-94 45 114-37m-96 47 116-38"/>' : ''}
    ${forests ? canopy.map(([x,y,s])=>tree(x,y,s)).join('') : tree(174,149,.66)+tree(436,146,.75)}
    ${coast ? trace('M332 238q36-51 75-42m-31 50q18-39 45-38m8 20 40-18') : ''}
    ${kind === 'field' ? '<g transform="translate(365 151)" class="exp-farmer"><ellipse cy="-21" rx="12" ry="4"/><circle cy="-17" r="5"/><path d="M0-12v21m0-16L-9 3M0-7l9 10m-9 6-6 13m6-13 6 13"/></g>' : ''}
    ${dot(92,180)}${dot(212,221,2)}${dot(311,186,3)}
  </g>`;
}

function soil(rock) {
  return `<path class="exp-substrate" d="M42 117h517v194H42z"/>
  <path class="exp-soil-a exp-layer" d="M42 138h517v64q-105 26-224 3T42 215z"/>
  <path class="exp-soil-b exp-layer" d="M42 215q174-32 293-10t224-3v58q-176-13-291 17T42 270z"/>
  <path class="exp-grass" d="M42 134q95-19 164-5t158-3 195 7v17H42z"/>
  ${tree(137,108,1.2)}${tree(278,100,1.48)}${tree(458,114,.85)}
  <g class="exp-roots">${trace('M137 147q4 62-31 101m31-77q-30 3-52 29m51-19q16 17 37 23')}${trace('M278 147q-14 43 7 111m-11-74q-36 19-51 46m51-33q22 20 58 28m-50 6q20 17 22 43')}${trace('M459 149q-8 47 21 91m-23-58q-25 9-35 26')}</g>
  <path class="exp-sample" d="M378 87v166m-8 0h16m-16-76h16m-16-44h16"/>
  ${[[105,224],[172,185],[222,230],[300,273],[330,204],[480,248],[431,205],[208,263]].map(([x,y],i)=>dot(x,y,i)).join('')}
  ${trace('M378 91q12-32 56-32h20')}
  ${panel(448,33,94,54)}<text class="exp-svg-muted" x="460" y="54">${htmlText("SAMPLE LOG")}</text><path class="exp-record" d="M461 71h15m6 0h18m7 0h23"/>
  <text class="exp-svg-small" x="399" y="112">${rock ? 'MINERAL SAMPLE' : 'SOIL CORE'}</text>`;
}

function records(kind) {
  if (kind === 'credits') {
    return [0,1,2].map(i=>`<g class="exp-credit" style="--delay:${i * 190}ms" transform="translate(${100+i*79} ${118-i*27})">
      <rect class="exp-substrate" width="240" height="145" rx="19" y="10"/>
      <rect class="exp-screen" width="240" height="145" rx="19"/>
      <circle class="exp-orb" cx="40" cy="42" r="23"/><text class="exp-svg-ink" x="26" y="47">${htmlText("CO₂")}</text>
      <text class="exp-svg-ink" x="75" y="40">${htmlText("CREDIT RECORD")}</text>
      <text class="exp-svg-muted" x="75" y="62">${htmlText("ISSUANCE · VINTAGE")}</text>
      ${lineSet(28,96,158)}</g>`).join('');
  }
  if (kind === 'review') return `${panel(105,57,286,235)}<text class="exp-svg-ink" x="133" y="93">${htmlText("EVIDENCE FILE")}</text>
    ${[126,183,240].map((y,i)=>`<g class="exp-mark" style="--delay:${i*190}ms">${tick(147,y)}${lineSet(175,y-4,145)}</g>`).join('')}
    ${trace('M390 175h37q17 0 17-17v-17h28')}${panel(436,100,106,80)}${tick(490,128)}<text class="exp-svg-muted" x="461" y="158">${htmlText("REVIEW")}</text>`;
  if (kind === 'value') return `${panel(55,92,148,165)}${panel(226,57,148,235)}${panel(397,92,148,165)}
    ${trace('M117 198h47q50 0 72-43l32-42m1 2 28 24 35-29m-64 3 32 56 39-18m-39 18 45 39 55-10h84')}
    <text class="exp-svg-ink" x="84" y="127">${htmlText("SALE")}</text><text class="exp-svg-ink" x="254" y="93">${htmlText("COSTS")}</text><text class="exp-svg-ink" x="424" y="127">${htmlText("PROCEEDS")}</text>
    ${dot(116,198)}${dot(268,113,1)}${dot(340,150,2)}${dot(483,198,3)}`;
  return `${panel(57,56,486,249)}<path class="exp-record" d="M57 105h486m-329 0v200"/>
    <text class="exp-svg-ink" x="84" y="88">${htmlText("PROJECT SCREEN")}</text>
    ${[132,181,230].map((y,i)=>`<g class="exp-mark" style="--delay:${i*190}ms">${tick(92,y+6)}${lineSet(112,y+1,64)}</g>`).join('')}
    <path class="exp-ground" d="M254 176l110-43 140 56-105 65-145-38z"/>
    ${trace('M280 184l81-29 112 42-76 39-117-29Z')}${dot(360,155)}${dot(473,197,2)}${dot(397,236,4)}`;
}

function industry(kind) {
  const renew = kind === 'renewable';
  const facility = ['industry','char'].includes(kind);
  return `<path class="exp-substrate" d="M42 244l264-88 258 98-252 58Z"/>
    ${renew ? [155,292,420].map((x,i)=>`<g transform="translate(${x} ${116+i*22})">
      <path class="exp-record" d="M0 12v107"/><g class="exp-rotor"><path class="exp-stem" d="M0 0v-50m0 50-43 25m43-25 43 25"/><circle class="exp-orb" r="8"/></g></g>`).join('') :
     facility ? '<path class="exp-ground" d="M206 230v-77l57 29 65-35v83zM326 216v-108h30v105m-95-36v-85h29v76"/>' :
     '<path class="exp-ground" d="M208 231v-48a77 67 0 0 1 154 0v48z"/><path class="exp-record" d="M219 204h130m-65-87v-20h151v58"/>'}
    ${panel(59,164,119,69)}${panel(429,150,113,83)}
    <text class="exp-svg-ink" x="74" y="190">${renew ? 'GENERATION' : facility ? 'INPUTS' : 'FEEDSTOCK'}</text>
    <text class="exp-svg-ink" x="448" y="179">${kind === 'gas' ? 'GAS FLOW' : 'METER'}</text>
    ${lineSet(449,193,62)}${trace('M178 199h22q13 0 13-12v-6m150 16h66')}${dot(200,199)}${dot(403,197,2)}`;
}

const radial = [[300,62],[459,95],[506,199],[396,280],[224,281],[107,213],[138,102]];
export function ecosystemLines() {
  return svg('exp-network-svg', radial.map(([x,y],i)=>`<g class="exp-branch" data-branch="${i}"><path d="M300 169Q${(300+x)/2+8} ${y} ${x} ${y}"/>${trace(`M300 169Q${(300+x)/2+8} ${y} ${x} ${y}`)}<circle class="exp-network-point" cx="${x}" cy="${y}" r="6"/></g>`).join(''));
}

export function scene(kind) {
  let content;
  if (['soil','rock'].includes(kind)) content = soil(kind === 'rock');
  else if (['field','crop','forest','restore','trees','coast'].includes(kind)) content = terrain(kind);
  else if (['energy','gas','waste','renewable','industry','char'].includes(kind)) content = industry(kind);
  else if (kind === 'network') return `<div class="exp-scene exp-scene-network">${ecosystemLines()}<span class="exp-scene-core">S</span><div class="exp-scene-spokes">${radial.map(([x,y],i)=>`<i style="--x:${x/6}%;--y:${y/3.6}%">${['⌖','↗','◆','✓','▤','◎','◇'][i]}</i>`).join('')}</div></div>`;
  else content = records(kind);
  return `<div class="exp-scene exp-scene-${kind}">${svg('exp-illustration',content)}</div>`;
}

export function heroOverlay() {
  return svg('exp-hero-overlay', `
    <path class="exp-hero-boundary" pathLength="1" d="M100 197 311 124l157 49-29 92-200 58-132-62z"/>
    <path class="exp-hero-boundary exp-hero-inner" pathLength="1" d="M311 124 324 223l115 42m-115-42-217 38m217-38-85 100m229-150 76-38"/>
    ${[[151,238,.75],[231,209,.7],[343,202,.8],[412,211,.75],[350,260,.7]].map(([x,y,s])=>tree(x,y,s)).join('')}
    ${dot(100,197)}${dot(311,124,1)}${dot(324,223,2)}${dot(439,265,3)}${dot(544,135,4)}`, '0 0 600 410');
}
