import { esc } from './markup.js';
import { bilingual } from './tools-copy.js';

export const productAttribution = () => esc(bilingual([
  'SegueCarbonCredits — a ClimateTech product by SegueIT',
  'SegueCarbonCredits — SegueIT का एक जलवायु प्रौद्योगिकी उत्पाद',
]));

export const operatorAttribution = () => esc(bilingual([
  'SegueIT operates SegueCarbonCredits.',
  'SegueIT, SegueCarbonCredits का संचालन करती है।',
]));
