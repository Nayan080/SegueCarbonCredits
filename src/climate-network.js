const inputs = [
  ['FIELD BOUNDARY', '⌖'],
  ['SATELLITE DATA', '◌'],
  ['METHOD DESIGN', '⌘'],
  ['COMMUNITY', '✳'],
];

const outcomes = [
  ['MONITORING', '◔'],
  ['VALIDATION', '✓'],
  ['REGISTRY', '▤'],
  ['BUYER REVIEW', '↗'],
];

const links = [
  'M 86 105 C 120 155 218 143 290 204',
  'M 228 105 C 246 151 272 174 294 202',
  'M 372 105 C 352 151 328 174 306 202',
  'M 514 105 C 480 155 382 143 310 204',
  'M 290 235 C 220 267 125 270 86 307',
  'M 294 238 C 272 272 246 282 228 307',
  'M 306 238 C 328 272 352 282 372 307',
  'M 310 235 C 380 267 475 270 514 307',
];

function tiles(items, type) {
  return items.map(([label, icon], index) => `
    <div class="network-node network-node-${type}" style="--node-index:${index}">
      <i aria-hidden="true">${icon}</i>
      <span><small>${type === 'input' ? 'EVIDENCE' : 'NEXT STEP'}</small><b>${label}</b></span>
      <em aria-hidden="true">↗</em>
    </div>`).join('');
}

export function climateNetworkScene() {
  return `<div class="climate-network-scene" role="img" aria-label="An animated 3D evidence network connecting field boundaries, satellite data, methodology, communities, monitoring, validation, registry and buyers.">
    <div class="network-scene-label"><i></i> EVIDENCE, CONNECTED</div>
    <div class="network-stage" aria-hidden="true">
      <div class="network-board">
        <div class="network-board-face"></div>
        <svg class="network-links" viewBox="0 0 600 420" preserveAspectRatio="none">
          <g class="network-link-shadow">${links.map(d => `<path d="${d}"/>`).join('')}</g>
          <g class="network-link-base">${links.map(d => `<path d="${d}"/>`).join('')}</g>
          <g class="network-link-flow">${links.map((d, index) => `<path style="--link-index:${index}" d="${d}"/>`).join('')}</g>
        </svg>
        <div class="network-node-row network-inputs">${tiles(inputs, 'input')}</div>
        <div class="network-node-row network-outcomes">${tiles(outcomes, 'outcome')}</div>
        <div class="network-hub">
          <span class="network-hub-orbit"></span>
          <b>SC</b>
          <small>SEGUE</small>
        </div>
        <div class="network-core-glow"></div>
      </div>
    </div>
    <div class="network-scene-caption"><span>PLACE</span><i></i><span>EVIDENCE</span><i></i><span>OUTCOME</span></div>
  </div>`;
}
