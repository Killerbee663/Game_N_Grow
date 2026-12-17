import { ageBands, availability, currencies, priceFormatter, priceIn, type Currency, type Format } from '../../lib/booking-rules';
import { chooseCurrency, displayCurrency, subscribeCurrency } from '../currency-choice';
import type { Locale } from '../../lib/locale';
import { bookingChoice, bookingHref } from '../../lib/routes';

/** Display currency is a preference, never a declaration of residence. */
export function setupPicker(locale: Locale) {
  const currency = document.querySelector<HTMLSelectElement>('#display-currency')!;
  const age = document.querySelector<HTMLSelectElement>('#age-band')!;
  const guidance = document.getElementById('age-guidance')!;
  const line = document.querySelector<HTMLElement>('[data-pick-line]')!;
  const edit = document.querySelector<HTMLElement>('[data-edit]')!;
  const intro = document.querySelector<HTMLButtonElement>('[data-intro]')!;
  const languageLink = document.querySelector<HTMLAnchorElement>('[data-lang-link]')!;
  const initial = bookingChoice(new URLSearchParams(history.state?.picker ?? location.search));
  let program = initial.program;
  const choices = availability.formatsFor().map(format => {
    const input = document.querySelector<HTMLInputElement>(`input[name=format][value="${format}"]`)!;
    const label = input.closest('label')!;
    return { format, input, label, price: label.querySelector('bdi')! };
  });
  function selectedFormat() {
    return choices.find(({ input }) => input.checked)?.format ?? null;
  }
  function select(picked: Format | null) {
    for (const { format, input, label } of choices) {
      input.checked = format === picked;
      label.classList.toggle('chosen', input.checked);
      if (input.checked) {
        const title = label.querySelector('.fm-name')!.textContent;
        line.replaceChildren(`${title} · `, label.querySelector('.fm-cost')!.cloneNode(true));
        const unit = label.querySelector('.fm-unit');
        if (unit) line.append(` · ${unit.textContent}`);
      }
    }
    if (!picked) line.textContent = line.dataset.empty!;
    edit.textContent = (picked ? edit.dataset.edit : edit.dataset.choose)!;
    intro.hidden = intro.disabled || !!picked;
    for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-book]')) link.href = bookingHref(locale, picked, program);
    const target = new URL(languageLink.href);
    if (picked) target.searchParams.set('format', picked);
    else target.searchParams.delete('format');
    if (program) target.searchParams.set('program', program);
    else target.searchParams.delete('program');
    languageLink.href = target.href;
  }
  function eligibility() {
    const picked = selectedFormat();
    const band = ageBands.find(value => value === age.value);
    const offered = availability.formatsFor(band);
    if (picked !== initial.format) program = undefined;
    const wrongProgram = picked && program && !availability.formatsFor(band, program).includes(picked);
    const cleared = picked && (!offered.includes(picked) || wrongProgram);
    if (cleared) program = undefined;
    for (const {format, input, label} of choices) {
      input.disabled = !offered.includes(format);
      label.classList.toggle('off', input.disabled);
    }
    const hint = !band ? 'all' : !availability.fullCatalog ? 'policy' : band === '7-9' ? 'young'
      : band === 'open-18+' ? 'open' : band === '18-25' ? 'clubs' : 'parent';
    const warning = wrongProgram ? guidance.dataset.unavailable : cleared ? guidance.dataset.cleared : '';
    guidance.textContent = offered.length ? [warning, guidance.dataset[hint]].filter(Boolean).join(' ') : guidance.dataset.pending!;
    select(cleared ? null : picked);
  }
  let displayed: Currency | undefined;
  function syncPicker() {
    const selected = displayCurrency();
    currency.value = selected;
    if (displayed !== selected) {
      const formatter = priceFormatter(selected, locale);
      for (const { price, format } of choices) price.textContent = formatter.format(priceIn(selected, format).amount);
      displayed = selected;
    }
    eligibility();
  }
  const match = choices.find(choice => choice.format === initial.format);
  if (match) match.input.checked = true;
  syncPicker();
  // History navigation can restore form controls after setup without firing change events.
  window.addEventListener('pageshow', syncPicker);
  subscribeCurrency(syncPicker);
  currency.addEventListener('change', () => {
    const selected = currencies.find(code => code === currency.value);
    if (selected) chooseCurrency(selected);
  });
  function rememberChoice() {
    eligibility();
    // A restored radio can have the same format as the original URL but no longer its program.
    const picker = new URL(bookingHref(locale, selectedFormat(), program), location.origin).search;
    history.replaceState({ ...history.state, picker }, '');
  }
  age.addEventListener('change', rememberChoice);
  for (const { input } of choices) input.addEventListener('change', rememberChoice);
  const consultation = choices.find(choice => choice.format === 'consultation');
  if (consultation) intro.addEventListener('click', () => {
    consultation.input.checked = true;
    rememberChoice();
  });
  return () => ({ format: selectedFormat() ?? undefined, program });
}
