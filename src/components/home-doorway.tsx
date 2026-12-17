import Image from 'next/image';
import { getDictionary } from '../content';
import type { Locale } from '../lib/locale';
import { ageBands, availability, currencies, formatDetails } from '../lib/booking-rules';
import { bookingHref, howItWorksId, routeHref } from '../lib/routes';
import { Artwork } from './arcade/artwork';
import { BookingForm, RoomSide } from './booking-form';
import { BookingSteps } from './booking-steps';
import './arcade/inner.css';
import './arcade/garden.css';
import './arcade/visitor.css';

const ruleIcons = [
  'M6 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 20v-2a6 6 0 0 1 12 0v2m2-16a3 3 0 0 1 0 6m1 3q3 1 3 5v2',
  'M6.5 5h11a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4',
  'M2.5 4.5h19v15h-19zM3 7l9 6 9-6',
  'M3 4v6h6M4 9a9 9 0 1 1 0 7m8-9v6l4 2',
];

function Arrow({ back = false }) {
  return <svg className={`icon ${back ? 'backward' : 'forward'}`} aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>;
}

export function HomeDoorway({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  const { home, brand, nav } = copy;
  const { how, formats: picker, book } = home.panels;
  const duration = new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: 'short' });
  const services = routeHref('services', locale);
  const formats = availability.formatsFor();
  const noSelection = formats.length ? book.none : copy.booking.pending;
  const enter = <a className="solid" data-book="" href={bookingHref(locale)}>{nav.book}<Arrow /></a>;

  return <>
    <div className="world" data-signs={JSON.stringify(home.signs)} data-press={home.press} data-start-label={home.pressLabel}>
      <Artwork home={home} brand={brand} locale={locale}>
        <section className="chamber" id="chamber" aria-labelledby="chamber-title" aria-hidden="true">
          <header className="chamber-head">
            <div className="guide-head">
              <button className="return" data-return="" tabIndex={-1}><Arrow back />{home.panels.back}</button>
              <span className="track" id="step-count" data-count={home.count} />
            </div>
            <h2 id="chamber-title" tabIndex={-1} aria-live="polite" aria-describedby="step-count">{how.title}</h2>
          </header>
            <div className="panel pages" data-panel="how" data-title={how.title} tabIndex={0} role="region" aria-labelledby="chamber-title" inert>
              <BookingSteps locale={locale} />
              <div className="actions">
                <button className="solid" data-goto="formats" hidden={!formats.length}>{how.next}<Arrow /></button>
                <a className="text-btn" href={`${services}#${howItWorksId}`}>{nav.services}</a>
              </div>
            </div>
            <div className="panel pages" data-panel="formats" data-title={picker.title} tabIndex={0} role="region" aria-labelledby="chamber-title" inert>
              {!formats.length && <><p>{copy.booking.pending}</p><a className="text-btn" href={routeHref('contact', locale)}>{copy.booking.fallback}</a></>}
              <div hidden={!formats.length}>
                <div className="filters">
                  <label>{copy.price.currencyMenu}<select id="display-currency" aria-describedby="display-note">
                    {currencies.map(code => <option key={code} value={code}>{code}</option>)}
                  </select><Arrow /></label>
                  <label>{picker.ageBand}<select id="age-band" data-age-band="" aria-describedby="age-guidance">
                    <option value="">{picker.anyAge}</option>
                    {ageBands.map(band => band === 'open-18+' ? <option key={band} value={band} dir="ltr">26+</option>
                      : <option key={band} value={band}>{copy.ageBands[band]}</option>)}
                  </select><Arrow /></label>
                </div>
                <p className="age-guidance" id="age-guidance" aria-live="polite" data-young={picker.young} data-clubs={picker.clubs}
                  data-open={picker.open} data-all={picker.allShown} data-parent={home.policy} data-policy={book.rules[0].body}
                  data-cleared={picker.cleared} data-age-unavailable={picker.unavailable} data-unavailable={copy.booking.unavailableProgram} />
                <a id="age-contact" className="text-btn" href={routeHref('contact', locale)} hidden>{copy.booking.fallback}</a>
                <fieldset className="formats">
                  <legend className="sr-only">{picker.legend}</legend>
                  <div className="format-options">
                    {formats.map(format => <label key={format} className="format-choice">
                      <input type="radio" name="format" value={format} />
                      <span className="fm-name">{copy.formats[format].name}</span>
                      <span className="fm-cost"><bdi className="fm-price" /> <bdi>{duration.format(formatDetails[format].minutes)}</bdi></span>
                      {formatDetails[format].perPerson && <span className="fm-unit">{copy.price.perPerson}</span>}
                      <span className="fm-desc">{copy.formats[format].summary}</span>
                      <span className="fm-unavailable">{picker.unavailable}</span>
                    </label>)}
                  </div>
                </fieldset>
                <p className="fine" id="display-note">{copy.price.residenceNote} {copy.price.taxNote}</p>
              </div>
              <div className="actions">{enter}<button className="text-btn" data-goto="book">{picker.next}</button>
                <a className="text-btn" href={services}>{copy.services.overview}</a>
              </div>
            </div>
            <div className="panel pages" data-panel="book" data-title={book.title} tabIndex={0} role="region" aria-labelledby="chamber-title" inert>
              <div className="pick-line">
                <span data-pick-line="" data-empty={noSelection}>{noSelection}</span>
                <button className="text-btn" data-goto="formats" data-edit={book.change} data-choose={book.choose} hidden={!formats.length}>{book.choose}</button>
                <button className="text-btn" data-intro="" disabled={!formats.includes('consultation')} hidden={!formats.includes('consultation')}>{book.intro}</button>
              </div>
              <ul className="thread rules">
                {book.rules.map((rule,i) => <li key={rule.title}>
                  <svg className="icon" aria-hidden="true" viewBox="0 0 24 24"><path d={ruleIcons[i]} /></svg>
                  <strong>{rule.title}</strong><span>{rule.body}</span>
                </li>)}
              </ul>
              <div className="actions">{enter}</div>
            </div>
        </section>
      </Artwork>
      <span className="scatter" aria-hidden="true"><i/><i/><i/><i/><i/></span>
      <span id="visited-step" hidden>{home.visited}</span>
      <span id="next-step" hidden>{home.next}</span>
      <span id="play-keys" hidden>{home.playKeys}</span>
    </div>
    <div className="crossing" hidden>
      <div className="wash" aria-hidden="true" />
      <button className="skip-entry">{copy.a11y.skipWalk}</button>
    </div>
    <dialog className="room" id="room" aria-labelledby="room-title">
      <div className="room-page">
        <RoomSide />
        <div className="room-inner">
          <header className="room-head">
            <Image src="/arcade/wordmark.webp" width={185} height={42} alt={brand.name} />
            <button data-close="">{copy.booking.close}<svg className="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
          </header>
          <div className="room-intro">
            <h2 id="room-title" tabIndex={-1}>{nav.book}</h2>
            <p>{home.policy}</p>
          </div>
          <BookingForm locale={locale} />
          <button className="return" data-close=""><Arrow back />{copy.booking.back}</button>
        </div>
      </div>
    </dialog>
    <script defer src="/arcade.js" />
  </>;
}
