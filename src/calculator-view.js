import { htmlText, locale } from './i18n.js';
import { field } from './markup.js';
import { calculatorPresets, pooledAuditExample, scenario, scenarioDisclaimer } from './scenario.js';

export const costFields = [
  ['development','Project development'],
  ['monitoring','Monitoring and verification'],
  ['facilitation','Aggregation & dMRV platform fee (₹)'],
  ['costs','Other project or transaction costs'],
];
export function calculatorSection({landing = false, details = ''} = {}) {
  const preset = landing ? calculatorPresets[0] : calculatorPresets.find(({id})=>id==='custom');
  const cost = costFields.reduce((total,[name])=>total+preset[name],0);
  const result = landing ? scenario(preset.quantity,preset.price,cost) : null;
  const currency = new Intl.NumberFormat(`${locale}-IN`,{style:'currency',currency:'INR',maximumFractionDigits:2});
  const format = value => result ? currency.format(value) : '—';
  const amount = (name,title) => field(name,title,'number',false,`min="0" step="any" inputmode="decimal" value="${preset[name]}"`);
  return `<section class="shell calculator-layout audit-calculator${landing?' market-landing-calculator':''}" id="${landing?'landing-calculator':'financial-flow'}">
      <form id="calc-form" class="calculator-form">
        <h2>${htmlText(landing?'Grouped-project calculator':'Scenario assumptions')}</h2>
        ${landing?`<p class="field-hint">${htmlText('Grouped projects can share verification costs. The ₹25L–₹80L standalone audit range is a planning estimate.')}</p>`:''}
        <fieldset class="market-presets"><legend>${htmlText("Illustrative asset presets")}</legend>
          <div class="exp-choices">${calculatorPresets.map(({id,label})=>`<button type="button" data-calculator-preset="${id}" aria-pressed="${id===preset.id}">${htmlText(label)}</button>`).join('')}</div>
          <p class="field-hint">${htmlText("Each preset uses editable annual planning assumptions and a fixed fee based on its example sale value.")}</p>
        </fieldset>
        <div class="audit-field-pair">${amount('quantity','Estimated credits per year')}${amount('price','Assumed price per credit (₹)')}</div>
        <fieldset><legend>${htmlText("Estimated costs (₹)")}</legend><div class="audit-field-pair">${costFields.map(([name,title])=>amount(name,title)).join('')}</div></fieldset>
        ${details}
      </form>
      <div class="scenario-card audit-results" aria-live="polite">
        <h2>${htmlText("Illustrative proceeds")}</h2><div class="scenario-output"><small>${htmlText("GROSS VALUE")}</small><strong id="gross-value">${format(result?.gross)}</strong></div>
        <div class="scenario-output"><small>${htmlText("ESTIMATED COSTS")}</small><strong id="cost-value">${format(result?.estimatedCosts)}</strong></div>
        <div class="scenario-output scenario-net"><small>${htmlText("NET PROCEEDS")}</small><strong id="net-value">${format(result?.net)}</strong></div>
        <div class="audit-money-bar" aria-hidden="true"><i id="cost-bar"></i><i id="proceeds-bar"></i></div>
        <p class="scenario-equation">${result ? htmlText('{quantity} credits × {price} − {costs}',{
          quantity:new Intl.NumberFormat(`${locale}-IN`).format(result.quantity),price:format(result.assumedPrice),costs:format(result.estimatedCosts),
        }) : htmlText("Enter an estimated quantity and assumed price to begin.")}</p>
        <small class="scenario-disclaimer">${htmlText(scenarioDisclaimer)} ${htmlText('Land area does not determine credit quantity.')}</small>
        <p class="scenario-equation market-savings"><strong>${htmlText("Pooled audit savings")}</strong><br>${htmlText(pooledAuditExample)}</p>
      </div>
    </section>`;
}
