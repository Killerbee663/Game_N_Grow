import { bookingLink, bookingReference, paymentStorageKey, type Booking } from '../lib/booking-link';
import {
  availability, bookingBand, calendarDay, currencyFor, formats, guessCountry, isProgramFormat, minimumNoticeDays,
  priceFor, priceFormatter, priceIn, type AgeBand, type Format, type Program, type Session,
} from '../lib/booking-rules';
import { localeParam, type Locale } from '../lib/locale';
import { bookingHref, rememberBookingChoice, type BookingChoice } from '../lib/routes';

/** Only show applicable controls. A hidden option must also be unavailable to the keyboard. */
function restrict(select: HTMLSelectElement, allowed: readonly string[], selected: string) {
  select.disabled = select.parentElement!.hidden = !allowed.length;
  for (const option of select.options) {
    if (option.value) option.hidden = option.disabled = !allowed.includes(option.value);
  }
  select.value = selected;
}

type UpdatePicker = (choice: BookingChoice) => void;

export function setupBooking(locale: Locale, updatePicker?: UpdatePicker) {
  const form = document.querySelector<HTMLFormElement>('#booking');
  if (!form) return;
  return bindBooking(form, locale, updatePicker);
}

function bindBooking(form: HTMLFormElement, locale: Locale, updatePicker?: UpdatePicker) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => form.querySelector<T>(selector)!;
  const birth = get<HTMLInputElement>('#birth');
  const day = get<HTMLInputElement>('#session-day');
  const ageLabel = get('[data-age-band-label]');
  const notice = get('.booking-notice');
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
  const fallback = get('[data-fallback]');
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
  // Null requires an explicit choice after the requested program became unavailable.
  let preferredProgram: Program | null | undefined;
  let introOnly = false;
  let reviewed: Booking | undefined;
  let invalid: HTMLElement | undefined;
  let frame = 0;

  function dateBounds(today: Date) {
    const current = calendarDay(today);
    if (birth.max === current) return;
    birth.max = current;
    day.min = calendarDay(today, minimumNoticeDays);
  }

  // Keep public choices only. A language change must never serialize the form.
  function syncBookingLinks() {
    const choice = preferredProgram === null ? {} : { format: preference, program: preferredProgram };
    if (updatePicker) return updatePicker(choice);
    const link = document.querySelector<HTMLAnchorElement>('[data-lang-link]');
    if (!link) return;
    const target = locale === 'ar' ? 'en' : 'ar';
    const href = bookingHref(target, choice.format, choice.program);
    rememberBookingChoice(href);
    const url = new URL(href, location.origin);
    url.searchParams.set(localeParam, target);
    link.href = url.href;
  }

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
    field.focus({ preventScroll: true });
    // A long form can leave the failed agreement or its label under the sticky header.
    (field.closest('label') ?? field).scrollIntoView({ block: 'start' });
  }
  function prices() {
    const currency = currencyFor(residence.value);
    const formatter = priceFormatter(currency, locale);
    for (const { format, price } of choices) price.textContent = formatter.format(priceIn(currency, format).amount);
    if (introOnly) showCost(get('[data-intro-price] .booking-cost'), 'consultation');
  }
  function showCost(container: HTMLElement, format: Format) {
    const { amount, currency } = priceFor(residence.value, format);
    const price = document.createElement('bdi');
    price.dir = 'ltr';
    price.textContent = `${currency} ${amount}`;
    const { label } = choices.find(choice => choice.format === format)!;
    const length = label.querySelector('.fm-length')!;
    container.replaceChildren(price, length.cloneNode(true));
    const unit = label.querySelector('.fm-unit');
    if (unit) container.append(unit.cloneNode(true));
  }
  function updateOffers(age: AgeBand) {
    const allowed = availability.formatsFor(age);
    const wrongFormat = preference && !allowed.includes(preference);
    if (wrongFormat) preference = undefined;
    const programs = isProgramFormat(preference) ? availability.programsFor(age, preference) : [];
    if (!programs.length) preferredProgram = undefined;
    else if (preferredProgram && !programs.includes(preferredProgram)) preferredProgram = null;
    notice.textContent = wrongFormat ? notice.dataset.cleared! : preferredProgram === null ? notice.dataset.unavailable! : '';
    get('fieldset').hidden = introOnly;
    get('[data-intro-price]').hidden = !introOnly;
    for (const { input, label, format } of choices) {
      input.disabled = label.hidden = !allowed.includes(format);
      input.checked = !input.disabled && format === preference;
      label.classList.toggle('chosen', input.checked);
    }
    const automatic = preferredProgram === undefined && programs.length === 1 ? programs[0] : '';
    restrict(program, programs, preferredProgram ?? automatic);
    const clubs = preference === 'social-club' ? availability.clubsFor(age) : [];
    restrict(club, clubs, clubs.find(value => value === club.value) ?? clubs[0] ?? '');
    consent.disabled = consent.parentElement!.hidden = booker.value !== 'parent';
    syncBookingLinks();
  }
  function selectedSession(age: AgeBand): Session | undefined {
    const format = choices.find(({ input }) => !input.disabled && input.checked)?.format;
    if (!format || !availability.formatsFor(age).includes(format)) return;
    if (format === 'consultation') return { format };
    if (format === 'social-club') {
      const selected = availability.clubsFor(age).find(value => value === club.value);
      if (selected) return { format, club: selected };
    } else {
      const selected = availability.programsFor(age, format).find(value => value === program.value);
      if (selected) return { format, program: selected };
    }
  }
  function resetOffers() {
    cancelAnimationFrame(frame);
    band = undefined;
    reviewed = undefined;
    ageLabel.hidden = offers.hidden = review.hidden = true;
    details.hidden = false;
    fallback.hidden = true;
    next.hidden = false;
    next.textContent = next.dataset.next!;
    for (const tick of form.querySelectorAll<HTMLInputElement>('[type=checkbox]')) tick.checked = false;
  }
  function finishOffers() {
    cancelAnimationFrame(frame);
    offers.hidden = options.hidden = agreements.hidden = false;
  }
  function showOffers(age: AgeBand) {
    resetOffers();
    for (const node of ageLabel.querySelectorAll<HTMLElement>('[data-band]')) node.hidden = node.dataset.band !== age;
    ageLabel.hidden = false;
    if (!residence.value) residence.value = guessCountry(Intl.DateTimeFormat().resolvedOptions().timeZone) ?? '';
    prices();
    updateOffers(age);
    options.hidden = agreements.hidden = true;
    next.textContent = next.dataset.review!;
    const choice = choices.find(({ input }) => input.checked) ?? choices.find(({ input }) => !input.disabled);
    if (!choice) {
      next.hidden = true;
      error.textContent = fallback.dataset.unavailable!;
      fallback.hidden = false;
      get('[data-fallback] a').focus();
      return;
    }
    band = age;
    const field = introOnly ? residence : choice.input;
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
    const today = new Date();
    dateBounds(today);
    if (!birth.value || !birth.validity.valid) {
      resetOffers();
      return fail(birth, error.dataset.invalid);
    }
    if (!day.value || !day.validity.valid) {
      resetOffers();
      return fail(day, error.dataset.invalidDay);
    }
    const who = booker.value;
    if (who !== 'parent' && who !== 'adult') return fail(booker);
    const age = bookingBand(birth.value, today, who, day.value);
    if (age === 'invalid' || age === 'invalidDay' || age === 'tooYoung' || age === 'needsAdult' || age === 'needsParent') {
      resetOffers();
      return fail(age === 'invalidDay' ? day : age === 'needsParent' || age === 'needsAdult' ? booker : birth, error.dataset[age]);
    }
    if (age !== band || (reviewed && (reviewed.sessionDay !== day.value || !form.checkValidity()))) {
      showOffers(age);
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
    reviewed = {
      session, sessionDay: day.value, band: age, booker: who, country: residence.value,
      language: language.value === 'ar' ? 'ar' : 'en',
    };
    const choice = choices.find(({ format }) => format === session.format)!;
    const formatName = choice.label.querySelector('.fm-name')!.textContent!;
    const group = session.format === 'social-club' ? club.selectedOptions[0].text
      : age === 'open-18+' ? '' : get('[data-band]:not([hidden])').textContent;
    get('[data-choice]').textContent = 'program' in session ? program.selectedOptions[0].text : formatName;
    get('[data-format-summary]').textContent = 'program' in session ? `${formatName} · ${group}` : group;
    showCost(get('.receipt .booking-cost'), session.format);
    get('[data-summary]').textContent = [residence, language, booker].map(select => select.selectedOptions[0].text).join(' · ');
    get('[data-day]').textContent = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(reviewed.sessionDay));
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
    if (target === birth || target === day || target === booker) resetOffers();
  }, { signal });
  residence.addEventListener('change', prices, { signal });
  program.addEventListener('change', () => {
    if (!band || !isProgramFormat(preference)) return;
    preferredProgram = availability.programsFor(band, preference).find(value => value === program.value);
    notice.textContent = '';
    syncBookingLinks();
  }, { signal });
  for (const { format, input } of choices) input.addEventListener('change', () => {
    if (preferredProgram === null) preferredProgram = undefined;
    preference = format;
    if (band) updateOffers(band);
  }, { signal });
  get('[data-edit-booking]').addEventListener('click', () => {
    reviewed = undefined;
    review.hidden = true;
    details.hidden = false;
    birth.focus();
  }, { signal });
  fallback.hidden = true;
  next.hidden = false;
  return {
    start({ format, program }: BookingChoice) {
      preference = format;
      preferredProgram = program;
      introOnly = format === 'consultation';
      dateBounds(new Date());
      syncBookingLinks();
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
