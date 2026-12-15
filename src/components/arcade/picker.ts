import { ageBands, currencyFor, formats, formatPrice, guessCountry, offersFor, priceFor, type Format } from '../../lib/booking-rules';
import type { Locale } from '../../lib/locale';
import { bookingHref } from '../../lib/routes';

/** All selections are local to the guide. Only the Format goes to the Booking page. */
export function setupPicker(locale: Locale) {
  const country = document.querySelector<HTMLSelectElement>('#country')!;
  const age = document.querySelector<HTMLSelectElement>('#age-band')!;
  const guidance = document.getElementById('age-guidance')!;
  const line = document.querySelector<HTMLElement>('[data-pick-line]')!;
  const edit = document.querySelector<HTMLElement>('[data-edit]')!;
  const intro = document.querySelector<HTMLElement>('[data-intro]')!;
  const choices = formats.map(format => {
    const input = document.querySelector<HTMLInputElement>(`input[value="${format}"]`)!;
    const label = input.closest('label')!;
    return { format, input, label, price: label.querySelector('bdi')! };
  });
  let picked: Format | null = null;
  function select(next: Format | null) {
    picked = next;
    for (const { format, input, label } of choices) {
      input.checked = format === next;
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
    for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-enter]')) link.href = bookingHref(locale, picked);
  }
  function prices() {
    document.querySelector('.currency')!.textContent = currencyFor(country.value);
    for (const { price, format } of choices) price.textContent = formatPrice(priceFor(country.value, format), locale);
    select(picked);
  }
  function eligibility() {
    const band = ageBands.find(value => value === age.value);
    const offered = band ? offersFor(band).formats : formats;
    const cleared = picked && !offered.includes(picked);
    for (const {format, input, label} of choices) {
      input.disabled = !offered.includes(format);
      label.classList.toggle('off', input.disabled);
    }
    const hint = !band ? 'all' : band === '7-9' ? 'young' : band === 'open-18+' ? 'open' : band === '18-25' ? 'clubs' : 'parent';
    guidance.textContent = `${cleared ? guidance.dataset.cleared + ' ' : ''}${guidance.dataset[hint]}`;
    if (cleared) select(null);
  }
  country.value = guessCountry(Intl.DateTimeFormat().resolvedOptions().timeZone) ?? 'other';
  prices();
  eligibility();
  country.addEventListener('change', prices);
  age.addEventListener('change', eligibility);
  for (const {input, format} of choices) input.addEventListener('change', () => {
    select(format);
    eligibility();
  });
  intro.addEventListener('click', () => select('consultation'));
  return () => bookingHref(locale, picked);
}
