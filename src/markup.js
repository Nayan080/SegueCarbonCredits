import { htmlText } from './i18n.js';

export const esc = (s='') => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const link = (to,label,cls='')=>`<a class="${cls}" href="${to}" data-link>${label}</a>`;
const label=(name,caption='')=>`<label>${htmlText(name)}${caption?`<span class="field-hint">${htmlText(caption)}</span>`:''}`;
export const field=(name,title,type='text',required=false,extra='')=>`${label(title)}<input name="${name}" type="${type}" ${required?'required':''} ${extra}></label>`;
export const areaField=(name,title,required=false,extra='')=>`${label(title)}<textarea name="${name}" rows="4" ${required?'required':''} ${extra}></textarea></label>`;
export const selectField=(name,title,options,required=false)=>`${label(title)}<select name="${name}" ${required?'required':''}><option value="">${htmlText('Choose one')}</option>${options.map(x=>`<option value="${esc(x)}">${htmlText(x)}</option>`).join('')}</select></label>`;
