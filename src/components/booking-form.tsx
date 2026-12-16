import { getDictionary, localeMeta } from '../content';
import { ageBands, formatDetails, formats, programs } from '../lib/booking-rules';
import { countries } from '../lib/countries';
import type { Locale } from '../lib/locale';
import { routeHref } from '../lib/routes';
import './booking.css';

export function RoomSide() {
  return <div className="room-side" aria-hidden="true">
    <div className="seal" data-stage="2">
      <i className="well"/><i className="lintel"/><i className="insignia"/>
      <div className="jewels" data-stage="0"><i/><i/><i/></div>
    </div>
  </div>;
}

export function BookingForm({ locale }: { locale: Locale }) {
  const copy = getDictionary(locale);
  const { booking: text, home: { panels }, routes } = copy;
  const regions = new Intl.DisplayNames(locale, { type: 'region' });
  const collator = new Intl.Collator(locale);
  const options = countries.map(code => ({ code, name: regions.of(code)! })).sort((a, b) => collator.compare(a.name, b.name));
  const duration = new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: 'short' });
  const account = process.env.NEXT_PUBLIC_CAL_ACCOUNT;
  const contact = <a className="text-btn" href={routeHref('contact', locale)}>{text.fallback}</a>;

  return <form id="booking" autoComplete="off" method="dialog" noValidate data-calendar={account} data-required={text.required} data-changed={text.bandChanged}>
    <div data-details="">
      <div className="booking-fields">
        <label>{text.birth}<input id="birth" type="date" required aria-describedby="age-note" /></label>
        <label>{text.booker}<select id="booker" required defaultValue="">
          <option value="" disabled>{text.booker}</option>
          <option value="parent">{text.parent}</option><option value="adult">{text.adult}</option>
        </select></label>
      </div>
      <p id="age-note" className="fine">{text.ageNote}</p>
      <div data-offers="" hidden>
        <p data-intro-price="" className="font-bold" aria-live="polite" hidden />
        <fieldset className="formats">
          <legend>{panels.formats.title}</legend>
          <div className="format-options">
            {formats.map(format => <label key={format} className="format-choice">
              <input type="radio" name="booking-format" value={format} required />
              <span className="fm-name">{copy.formats[format].name}</span>
              <span className="fm-cost"><bdi className="fm-price"/> <span>{duration.format(formatDetails[format].minutes)}</span></span>
              {formatDetails[format].perPerson && <span className="fm-unit">{copy.price.perPerson}</span>}
              <span className="fm-desc">{copy.formats[format].summary}</span>
            </label>)}
          </div>
        </fieldset>
        <div className="booking-fields" data-options="">
          <label hidden>{text.program}<select id="program" disabled required>
            {programs.map(program => <option key={program} value={program}>{copy.programs[program].title}</option>)}
          </select></label>
          <label hidden>{text.club}<select id="club" disabled required>
            {ageBands.filter(band => band !== '7-9').map(band => <option key={band} value={band}>{copy.ageBands[band]}</option>)}
          </select></label>
          <label>{panels.formats.country}<select id="residence" required defaultValue="">
            <option value="" disabled>{panels.formats.country}</option>
            {options.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
          </select></label>
          <label>{text.language}<select id="session-language">
            <option value="en">{localeMeta.en.nativeName}</option><option value="ar">{localeMeta.ar.nativeName}</option>
          </select></label>
        </div>
        <p className="fine">{copy.price.taxNote}</p>
        <div className="agreements">
          <label><input id="consent" type="checkbox" required />{text.consent}</label>
          <label><input type="checkbox" required /><span>{text.terms} <a href={routeHref('terms', locale)}>{routes.terms.title}</a></span></label>
          <label><input type="checkbox" required /><span>{text.cancellation} {panels.book.rules[3].body}</span></label>
          <label><input type="checkbox" required /><span>{text.crisis} <a href={routeHref('crisis', locale)}>{routes.crisis.title}</a></span></label>
        </div>
      </div>
      <p role="alert" id="booking-error" data-invalid={text.invalid} data-too-young={text.tooYoung}
        data-needs-parent={text.needsParent} data-needs-adult={text.needsAdult} />
      <button type="submit" className="solid" hidden data-next={text.next} data-review={text.review}>{text.next}</button>
      <div data-fallback="">{contact}</div>
    </div>
    <div data-review="" hidden>
      <h3 tabIndex={-1}>{text.review}</h3>
      <div className="receipt">
        <strong data-choice=""/><bdi className="fm-cost"/><span data-summary=""/>
      </div>
      <button className="text-btn" type="button" data-edit-booking="">{text.edit}</button>
      <p>{panels.book.rules[2].body}</p>
      {account ? <><p>{text.confirm}</p><button type="submit" className="solid">{text.calendar}</button></>
        : <><p>{text.pending}</p>{contact}</>}
    </div>
  </form>;
}
