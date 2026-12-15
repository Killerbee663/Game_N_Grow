import { ageBands, currencyFor, formats, formatPrice, guessCountry, offersFor, priceFor, type Format } from '../../lib/booking-rules';
import type { Locale } from '../../lib/locale';
import { bookingHref } from '../../lib/routes';

/** Only the Format travels in a shared link. The room can also use the local country. */
export function setupPicker(locale: Locale) {
  const country = document.querySelector<HTMLSelectElement>('#country')!;
  const age = document.querySelector<HTMLSelectElement>('#age-band')!;
  const guidance = document.getElementById('age-guidance')!;
  const line = document.querySelector<HTMLElement>('[data-pick-line]')!;
  const edit = document.querySelector<HTMLElement>('[data-edit]')!;
  const intro = document.querySelector<HTMLElement>('[data-intro]')!;
  const choices = formats.map(format => {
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
    intro.hidden = !!picked;
    for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-book]')) link.href = bookingHref(locale, picked);
  }
  function prices() {
    document.querySelector('.currency')!.textContent = currencyFor(country.value);
    for (const { price, format } of choices) price.textContent = formatPrice(priceFor(country.value, format), locale);
  }
  function eligibility() {
    const picked = selectedFormat();
    const band = ageBands.find(value => value === age.value);
    const offered = band ? offersFor(band).formats : formats;
    const cleared = picked && !offered.includes(picked);
    for (const {format, input, label} of choices) {
      input.disabled = !offered.includes(format);
      label.classList.toggle('off', input.disabled);
    }
    const hint = !band ? 'all' : band === '7-9' ? 'young' : band === 'open-18+' ? 'open' : band === '18-25' ? 'clubs' : 'parent';
    guidance.textContent = `${cleared ? guidance.dataset.cleared + ' ' : ''}${guidance.dataset[hint]}`;
    select(cleared ? null : picked);
  }
  function syncPicker() {
    if (!country.value) country.value = guessCountry(Intl.DateTimeFormat().resolvedOptions().timeZone) ?? 'other';
    prices();
    eligibility();
  }
  syncPicker();
  // History navigation can restore form controls after setup without firing change events.
  window.addEventListener('pageshow', syncPicker);
  country.addEventListener('change', syncPicker);
  age.addEventListener('change', eligibility);
  for (const { input } of choices) input.addEventListener('change', eligibility);
  intro.addEventListener('click', () => select('consultation'));
  return () => ({ format: selectedFormat() ?? undefined, country: country.value });
}
