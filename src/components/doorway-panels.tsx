import Image from 'next/image';
import { useState, type Ref } from 'react';
import type { Dictionary } from '../content/en';
import {
  ageBands,
  currencyFor,
  formats,
  guessCountry,
  listedCountries,
  offersFor,
  type AgeBand,
  type Format,
  type ListedCountry,
} from '../lib/booking-rules';
import type { Locale } from '../lib/locale';
import { bookingHref } from '../lib/routes';
import controllerSprout from '../assets/home/controller-sprout.webp';
import { BookLink } from './portal';
import { Price } from './price';
import s from './doorway-panels.module.css';

export type PanelKey = 'how' | 'formats' | 'book';

type PanelsCopy = Pick<Dictionary, 'home' | 'formats' | 'ageBands' | 'price'>;

/** A listed Country of residence, or `other` for every country that pays in US dollars. */
type CountryChoice = ListedCountry | 'other';

/**
 * The session picker's state, shared by the Formats and Booking panels so a pick survives switching
 * panels. The country starts from the browser time zone. The static render never shows it, because
 * the panels only open after a click.
 */
export function usePicker() {
  const [country, setCountry] = useState<CountryChoice>(
    () => guessCountry(Intl.DateTimeFormat().resolvedOptions().timeZone) ?? 'other',
  );
  const [band, setBand] = useState<AgeBand | null>(null);
  const [format, setFormat] = useState<Format | null>(null);
  // True after an Age band change removed the picked Format, until the next pick.
  const [cleared, setCleared] = useState(false);

  return {
    country,
    setCountry,
    band,
    format,
    cleared,
    currency: currencyFor(country),
    offered: band ? offersFor(band).formats : formats,
    chooseBand(next: AgeBand | null) {
      const keep = format === null || next === null || offersFor(next).formats.includes(format);
      setBand(next);
      if (!keep) setFormat(null);
      setCleared(!keep);
    },
    chooseFormat(next: Format) {
      setFormat(next);
      setCleared(false);
    },
  };
}

export type Picker = ReturnType<typeof usePicker>;

/**
 * One panel inside the doorway: How it works, the session picker, or the booking rules. On wide
 * screens it fills the lit doorway; on narrower ones it sits under the stones (`placement="room"`).
 * The Back to Start button closes it; the Home scene also closes it on Escape.
 */
export function DoorwayPanel({
  id,
  panel,
  placement,
  locale,
  copy,
  picker,
  headingRef,
  onOpen,
  onClose,
}: {
  id: string;
  panel: PanelKey;
  placement: 'door' | 'room';
  locale: Locale;
  copy: PanelsCopy;
  picker: Picker;
  headingRef: Ref<HTMLHeadingElement>;
  onOpen: (panel: PanelKey) => void;
  onClose: () => void;
}) {
  const { panels } = copy.home;

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={s.panel} data-placement={placement}>
      <div className={s.head}>
        <button type="button" className={s.back} onClick={onClose}>
          <Image src={controllerSprout} alt="" className={s.backMark} />
          {panels.back}
        </button>
        <h2 id={`${id}-title`} ref={headingRef} tabIndex={-1} className={s.title}>
          {panels[panel].title}
        </h2>
      </div>

      <div className={s.body}>
        {panel === 'how' && (
          <>
            <ul className={s.thread}>
              {panels.how.points.map((point) => (
                <li key={point.title}>
                  <strong>{point.title}</strong>
                  <span>{point.body}</span>
                </li>
              ))}
            </ul>
            <Onward label={panels.how.next} onClick={() => onOpen('formats')} />
          </>
        )}
        {panel === 'formats' && <SessionPicker id={id} locale={locale} copy={copy} picker={picker} onOpen={onOpen} />}
        {panel === 'book' && <BookingRules locale={locale} copy={copy} picker={picker} onOpen={onOpen} />}
      </div>
    </section>
  );
}

/** Country of residence, then Age band, then the Formats that band can book, priced for the country. */
function SessionPicker({
  id,
  locale,
  copy,
  picker,
  onOpen,
}: {
  id: string;
  locale: Locale;
  copy: PanelsCopy;
  picker: Picker;
  onOpen: (panel: PanelKey) => void;
}) {
  const text = copy.home.panels.formats;
  const regions = new Intl.DisplayNames(locale, { type: 'region' });

  return (
    <>
      <div className={s.filters}>
        <div className={s.field}>
          <label htmlFor={`${id}-country`}>{text.country}</label>
          <select
            id={`${id}-country`}
            value={picker.country}
            onChange={(event) => {
              const chosen = event.target.value;
              picker.setCountry(listedCountries.find((country) => country === chosen) ?? 'other');
            }}
          >
            {listedCountries.map((country) => (
              <option key={country} value={country}>
                {`${regions.of(country)} (${currencyFor(country)})`}
              </option>
            ))}
            <option value="other">{`${text.otherCountry} (${currencyFor('other')})`}</option>
          </select>
        </div>
        <div className={s.field}>
          <label htmlFor={`${id}-band`}>{text.ageBand}</label>
          <select
            id={`${id}-band`}
            value={picker.band ?? ''}
            aria-describedby={`${id}-band-note`}
            onChange={(event) => {
              const chosen = event.target.value;
              picker.chooseBand(ageBands.find((band) => band === chosen) ?? null);
            }}
          >
            <option value="">{text.anyAge}</option>
            {ageBands.map((band) => (
              <option key={band} value={band}>
                {copy.ageBands[band]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p id={`${id}-band-note`} className={picker.cleared ? s.alert : s.note}>
        {picker.cleared ? text.cleared : picker.band === null ? text.allShown : ''}
      </p>
      {/* Always rendered, so screen readers announce the message when a band change clears the pick. */}
      <p className="sr-only" aria-live="polite">
        {picker.cleared ? text.cleared : ''}
      </p>

      <fieldset className={s.choices}>
        <legend className="sr-only">{text.legend}</legend>
        {picker.offered.map((format) => (
          <label key={format} className={s.choice}>
            <input
              type="radio"
              name={`${id}-format`}
              value={format}
              checked={picker.format === format}
              onChange={() => picker.chooseFormat(format)}
            />
            <span className={s.choiceName}>{copy.formats[format].name}</span>
            <Price
              format={format}
              locale={locale}
              copy={copy.price}
              currency={picker.currency}
              className={s.choicePrice}
            />
            <span className={s.choiceSummary}>{copy.formats[format].summary}</span>
          </label>
        ))}
      </fieldset>
      <p className={s.fine}>{copy.price.taxNote}</p>

      <Onward label={text.next} onClick={() => onOpen('book')} />
    </>
  );
}

/** The picked Format, the booking rules and the way to the Booking page, carrying the pick. */
function BookingRules({
  locale,
  copy,
  picker,
  onOpen,
}: {
  locale: Locale;
  copy: PanelsCopy;
  picker: Picker;
  onOpen: (panel: PanelKey) => void;
}) {
  const text = copy.home.panels.book;
  const { format } = picker;

  return (
    <>
      <div className={s.pick}>
        {format ? (
          <>
            <span className={s.pickLabel}>{text.picked}</span>
            <span className={s.pickValue}>
              {copy.formats[format].name}
              <Price format={format} locale={locale} copy={copy.price} currency={picker.currency} className={s.pickPrice} />
            </span>
          </>
        ) : (
          <span className={s.pickNone}>{text.none}</span>
        )}
        <button type="button" className={s.textButton} onClick={() => onOpen('formats')}>
          {format ? text.change : text.choose}
        </button>
      </div>

      <ul className={`${s.thread} ${s.rules}`}>
        {text.rules.map((rule) => (
          <li key={rule.title}>
            <strong>{rule.title}</strong>
            <span>{rule.body}</span>
          </li>
        ))}
      </ul>

      <div className={s.actions}>
        <BookLink href={bookingHref(locale, format)} className={s.go}>
          {text.cta}
        </BookLink>
      </div>
    </>
  );
}

function Onward({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className={s.actions}>
      <button type="button" className={s.onward} onClick={onClick}>
        <span className={s.onwardText}>{label}</span>
        <span className={s.arrow} aria-hidden="true">
          →
        </span>
      </button>
    </div>
  );
}
