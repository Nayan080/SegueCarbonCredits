import { t } from './i18n.js';

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
}[char]));

export const loadingState = label => `<p class="ui-loading" role="status">${escape(t(label))}</p>`;
export const retryButton = label => `<button type="button" class="button button-outline button-small" data-retry>${escape(t(label))}</button>`;

export function showFeedback(host, message, { error = false, retry, label = 'Try again' } = {}) {
  if (!host?.isConnected) return;
  host.classList.toggle('error', error);
  host.textContent = t(message);
  if (!retry) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button button-outline button-small ui-feedback-retry';
  button.textContent = t(label);
  button.addEventListener('click', retry);
  host.append(' ', button);
}

const pending = new WeakSet();

export async function withPending(control, label, operation, scope = control) {
  if (pending.has(scope)) return;
  pending.add(scope);
  const original = [...control.childNodes];
  const disabled = control.disabled;
  control.disabled = true;
  control.dataset.pending = '';
  control.textContent = t(label);
  try {
    return await operation();
  } finally {
    pending.delete(scope);
    control.disabled = disabled;
    delete control.dataset.pending;
    control.replaceChildren(...original);
  }
}

export const isPending = target => pending.has(target);

let fieldErrorId = 0;

function clearFieldError(input) {
  const id = input.dataset.fieldError;
  if (!id) return;
  document.getElementById(id)?.remove();
  input.removeAttribute('aria-invalid');
  const descriptions = (input.getAttribute('aria-describedby') || '').split(' ').filter(item => item && item !== id);
  if (descriptions.length) input.setAttribute('aria-describedby', descriptions.join(' '));
  else input.removeAttribute('aria-describedby');
  delete input.dataset.fieldError;
}

function setFieldError(input, message) {
  clearFieldError(input);
  const label = input.closest('label');
  const error = document.createElement('span');
  error.className = 'ui-field-error';
  error.id = `field-error-${++fieldErrorId}`;
  error.textContent = message;
  (label || input).after(error);
  input.dataset.fieldError = error.id;
  input.setAttribute('aria-invalid', 'true');
  const ids = [input.getAttribute('aria-describedby'), error.id].filter(Boolean);
  input.setAttribute('aria-describedby', ids.join(' '));
}

export function enableInlineValidation(form) {
  if (!form) return;
  form.noValidate = true;
  const clear = event => {
    if (event.target.dataset?.fieldError) clearFieldError(event.target);
    if (event.target.type === 'radio') {
      for (const input of form.querySelectorAll('input[type=radio][aria-invalid]')) {
        if (input.name === event.target.name) clearFieldError(input);
      }
    }
  };
  form.addEventListener('input', clear);
  form.addEventListener('change', clear);
  form.addEventListener('reset', () => form.querySelectorAll('[aria-invalid]').forEach(clearFieldError));
}

export function validateFields(fields, rules = {}) {
  let first;
  for (const input of fields) {
    if (!input.willValidate || (input.type === 'radio' && first?.name === input.name)) continue;
    const blank = input.required && ['text','tel','password','textarea','search'].includes(input.type) && !input.value.trim();
    const message = (blank ? t('Complete this field.') : validationError(input))
      || t(rules[input.name]?.(input.value));
    if (message) {
      setFieldError(input, message);
      first ??= input;
    } else clearFieldError(input);
  }
  first?.focus();
  return !first;
}

function validationError(input) {
  const validity = input.validity;
  if (validity.valid) return '';
  if (validity.valueMissing) {
    if (input.type === 'checkbox') return t('Check this box to continue.');
    if (input.type === 'radio' || input.tagName === 'SELECT') return t('Choose an option.');
    return t('Complete this field.');
  }
  if (validity.typeMismatch && input.type === 'email') return t('Enter a valid email address.');
  if (validity.badInput && input.type === 'number') return t('Enter a number.');
  if (validity.tooShort) return t('Use at least {min} characters.',{ min:input.minLength });
  if (validity.tooLong) return t('Use at most {max} characters.',{ max:input.maxLength });
  if (validity.rangeUnderflow) return t('Enter a value of at least {min}.',{ min:input.min });
  if (validity.rangeOverflow) return t('Enter a value of at most {max}.',{ max:input.max });
  if (validity.stepMismatch) return t('Choose an amount that matches the allowed step.');
  return t('Enter a valid value.');
}
