'use client';

import { useState, useSyncExternalStore } from 'react';
import type { Dictionary } from '../content/en';
import { guessCountry, listedCountries, type ListedCountry } from '../lib/booking-rules';
import { crisisLines } from '../lib/crisis';
import type { Locale } from '../lib/locale';

const subscribe = () => () => {};
const server = () => undefined;
const zone = () => guessCountry(Intl.DateTimeFormat().resolvedOptions().timeZone);
type Selection = ListedCountry | 'all' | 'other';

function Phone({ number }: { number: string }) {
  return <a href={`tel:${number.replaceAll(' ', '')}`}><bdi dir="ltr">{number}</bdi></a>;
}

/** All lines are present in the exported HTML. A device suggestion never overrides a manual choice. */
export function CrisisSupport({ locale, copy }: { locale: Locale; copy: Dictionary['crisis'] }) {
  const suggested = useSyncExternalStore(subscribe, zone, server);
  const [choice, setChoice] = useState<Selection>();
  const selected = choice ?? suggested ?? 'all';
  const names = new Intl.DisplayNames(locale, { type: 'region' });

  return <div className="support">
    <p><strong>{copy.notice}</strong></p>
    <div className="country-tools">
      <label htmlFor="support-country">{copy.country}</label>
      <select id="support-country" value={selected} onChange={event => {
        const value = event.target.value;
        setChoice(value === 'other' ? 'other' : listedCountries.find(country => country === value) ?? 'all');
      }}>
        <option value="all">{copy.all}</option>
        {listedCountries.map(code => <option key={code} value={code}>{names.of(code)}</option>)}
        <option value="other">{copy.other}</option>
      </select>
    </div>
    <p role="status">{!choice && suggested ? copy.suggested : ''}</p>
    <div aria-live="polite">
      {selected === 'other' && <p>{copy.unlisted}</p>}
      {listedCountries.filter(code => selected === 'all' || selected === code).map(code => {
        const { emergency, phone, source } = crisisLines[code];
        return <section key={code}>
          <h2>{names.of(code)}</h2>
          <dl>
            <div><dt>{copy.emergency}</dt><dd><Phone number={emergency} /></dd></div>
            <div><dt><a href={source} rel="noreferrer">{copy.lines[code]}</a></dt><dd><Phone number={phone} /></dd></div>
          </dl>
        </section>;
      })}
    </div>
    <a className="text-btn" href="https://findahelpline.com/" rel="noreferrer">{copy.directory}</a>
  </div>;
}
