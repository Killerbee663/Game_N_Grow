import { bookingLink, bookingReference, paymentStorageKey, type Booking } from '../lib/booking-link';
import { bookingBand, formats, formatPrice, offersFor, priceFor, type AgeBand, type Format, type Session } from '../lib/booking-rules';
import type { Locale } from '../lib/locale';

/** Only show applicable controls. A hidden option must also be unavailable to the keyboard. */
function restrict(select: HTMLSelectElement, allowed: readonly string[]) {
  select.disabled = select.parentElement!.hidden = !allowed.length;
  for (const option of select.options) option.hidden = option.disabled = !allowed.includes(option.value);
  if (!allowed.includes(select.value)) select.value = allowed[0] ?? '';
}

export function setupBooking(locale: Locale) {
  const form = document.querySelector<HTMLFormElement>('#booking')!;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => form.querySelector<T>(selector)!;
  const birth = get<HTMLInputElement>('#birth');
  const booker = get<HTMLSelectElement>('#booker');
  const program = get<HTMLSelectElement>('#program');
  const club = get<HTMLSelectElement>('#club');
  const residence = get<HTMLSelectElement>('#residence');
  const language = get<HTMLSelectElement>('#session-language');
  const consent = get<HTMLInputElement>('#consent');
  const details = get('[data-details]');
  const offers = get('[data-offers]');
  const options = get('[data-options]');
  const agreements = get('.agreements');
  const review = get('div[data-review]');
  const next = get('button[data-next]');
  const error = get('#booking-error');
  const choices = formats.map(format => {
    const input = get<HTMLInputElement>(`input[value="${format}"]`);
    const label = input.closest('label')!;
    return { format, input, label, price: label.querySelector('bdi')! };
  });
  const controller = new AbortController();
  const { signal } = controller;
  let band: AgeBand | undefined;
  let preference: Format | undefined;
  let introOnly = false;
  let suggestedCountry = '';
  let reviewed: Booking | undefined;
  let invalid: HTMLElement | undefined;
  let frame = 0;

  function clearError() {
    invalid?.removeAttribute('aria-invalid');
    invalid?.removeAttribute('aria-errormessage');
    invalid = undefined;
    error.textContent = '';
  }
  function fail(field: HTMLElement, message = form.dataset.required) {
    invalid = field;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-errormessage', error.id);
    error.textContent = message!;
    field.focus();
  }
  function prices() {
    for (const { format, price } of choices) price.textContent = formatPrice(priceFor(residence.value, format), locale);
  }
  function updateOffers(age: AgeBand) {
    const allowed = offersFor(age);
    get('fieldset').hidden = introOnly;
    get('[data-intro-price]').hidden = !introOnly;
    for (const { input, label, format } of choices) {
      input.disabled = label.hidden = !allowed.formats.includes(format);
      input.checked = !input.disabled && format === preference;
      label.classList.toggle('chosen', input.checked);
      if (format === 'consultation' && introOnly) {
        get('[data-intro-price]').textContent = `${label.querySelector('.fm-name')!.textContent} · ${label.querySelector('.fm-cost')!.textContent}`;
      }
    }
    restrict(program, preference === 'one-on-one' || preference === 'structured-group' ? allowed.programs : []);
    restrict(club, preference === 'social-club' ? allowed.socialClubs : []);
    consent.disabled = consent.parentElement!.hidden = booker.value !== 'parent';
  }
  function selectedSession(age: AgeBand): Session | undefined {
    const format = choices.find(({ input }) => !input.disabled && input.checked)?.format;
    const allowed = offersFor(age);
    if (format === 'consultation') return { format };
    if (format === 'social-club') {
      const selected = allowed.socialClubs.find(value => value === club.value);
      if (selected) return { format, club: selected };
    } else if (format) {
      const selected = allowed.programs.find(value => value === program.value);
      if (selected) return { format, program: selected };
    }
  }
  function resetOffers() {
    cancelAnimationFrame(frame);
    band = undefined;
    reviewed = undefined;
    offers.hidden = review.hidden = true;
    details.hidden = false;
    next.textContent = next.dataset.next!;
    for (const tick of form.querySelectorAll<HTMLInputElement>('[type=checkbox]')) tick.checked = false;
  }
  function finishOffers() {
    cancelAnimationFrame(frame);
    offers.hidden = options.hidden = agreements.hidden = false;
  }
  function showOffers(age: AgeBand) {
    resetOffers();
    band = age;
    if (!residence.value) residence.value = suggestedCountry;
    prices();
    updateOffers(age);
    options.hidden = agreements.hidden = true;
    next.textContent = next.dataset.review!;
    const choice = choices.find(({ input }) => input.checked) ?? choices.find(({ input }) => !input.disabled);
    const field = introOnly ? residence : choice!.input;
    // Lay out the eligible choices separately from the country list and agreements.
    const active = document.activeElement;
    frame = requestAnimationFrame(() => {
      offers.hidden = false;
      frame = requestAnimationFrame(() => {
        options.hidden = false;
        if (document.activeElement === active) field.focus();
        frame = requestAnimationFrame(finishOffers);
      });
    });
  }
  function submit(event: SubmitEvent) {
    event.preventDefault();
    clearError();
    if (reviewed && (review.hidden || !form.dataset.calendar)) return;
    if (!birth.value) return fail(birth, error.dataset.invalid);
    const who = booker.value;
    if (who !== 'parent' && who !== 'adult') return fail(booker);
    const age = bookingBand(birth.value, new Date(), who);
    if (age === 'invalid' || age === 'tooYoung' || age === 'needsAdult' || age === 'needsParent') {
      resetOffers();
      return fail(age === 'invalid' || age === 'tooYoung' ? birth : booker, error.dataset[age]);
    }
    // A review can survive midnight, including a trip back from the calendar.
    if (age !== band) {
      const changed = !!reviewed;
      showOffers(age);
      if (changed) error.textContent = form.dataset.changed!;
      return;
    }
    if (reviewed) {
      const reference = bookingReference();
      const href = bookingLink(form.dataset.calendar!, reviewed, reference);
      try {
        sessionStorage.setItem(paymentStorageKey, JSON.stringify({ reference, country: reviewed.country, format: reviewed.session.format }));
      } catch { /* The booking email also links to payment. */ }
      location.assign(href);
      return;
    }
    finishOffers();
    const missing = form.querySelector<HTMLElement>(':is(input,select):invalid');
    if (missing) return fail(missing);
    const session = selectedSession(age);
    if (!session) return;
    reviewed = { session, band: age, booker: who, country: residence.value, language: language.value === 'ar' ? 'ar' : 'en' };
    const choice = choices.find(({ format }) => format === session.format)!;
    const extra = session.format === 'consultation' ? null : session.format === 'social-club' ? club : program;
    get('[data-choice]').textContent = choice.label.querySelector('.fm-name')!.textContent;
    get('.receipt .fm-cost').textContent = [choice.price.textContent, choice.label.querySelector('.fm-cost span')!.textContent,
      choice.label.querySelector('.fm-unit')?.textContent].filter(Boolean).join(' · ');
    get('[data-summary]').textContent = [extra, residence, language, booker].map(select => select?.selectedOptions[0]?.text).filter(Boolean).join(' · ');
    // Commit the review outside the input task. A second activation cannot
    // send the booking while the review is still hidden.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        details.hidden = true;
        review.hidden = false;
        get('h3').focus();
      });
    });
  }

  form.addEventListener('submit', submit, { signal });
  form.addEventListener('keydown', event => {
    if (event.key === 'Tab' && band && !reviewed && agreements.hidden) finishOffers();
  }, { signal });
  form.addEventListener('input', ({ target }) => {
    clearError();
    if (reviewed && review.hidden) {
      cancelAnimationFrame(frame);
      reviewed = undefined;
    }
    if (target === birth || target === booker) resetOffers();
  }, { signal });
  residence.addEventListener('change', () => {
    prices();
    if (band && introOnly) updateOffers(band);
  }, { signal });
  for (const { format, input } of choices) input.addEventListener('change', () => {
    preference = format;
    if (band) updateOffers(band);
  }, { signal });
  get('[data-edit-booking]').addEventListener('click', () => {
    reviewed = undefined;
    review.hidden = true;
    details.hidden = false;
    birth.focus();
  }, { signal });
  get('[data-fallback]').hidden = true;
  next.hidden = false;
  return {
    start(format?: Format, country?: string) {
      preference = format;
      introOnly = format === 'consultation';
      suggestedCountry = country && country !== 'other' ? country : '';
    },
    reset() {
      form.reset();
      clearError();
      resetOffers();
    },
    dispose() {
      cancelAnimationFrame(frame);
      controller.abort();
    },
  };
}
