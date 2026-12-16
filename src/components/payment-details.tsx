'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Dictionary } from '../content/en';
import { formatDetails, priceFor } from '../lib/booking-rules';
import type { Locale } from '../lib/locale';
import { takePayment, wiseAccounts, type Payment } from '../lib/payment';
import { bookingHref, routeHref } from '../lib/routes';
import './payment.css';

type Copy = Dictionary['payment'];
type Props = { locale: Locale; copy: Copy; formats: Dictionary['formats']; perPerson: string };

function Icon({ path }: { path: string }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={path} /></svg>;
}

const check = <Icon path="m5 12 4.5 4.5L19 7" />;
const duplicate = <Icon path="M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM16 8V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />;

function TransferField({ copy, number, field, value, currency, attemptRef }: {
  copy: Copy; number: number; field: keyof Copy['fields']; value: string; currency?: string; attemptRef: { current: number };
}) {
  const label = copy.fields[field];
  const reference = field === 'reference';
  const [status, setStatus] = useState<'copied' | 'manual' | 'done'>();
  const text = useRef<HTMLSpanElement>(null);
  const done = status === 'copied' || status === 'done';

  useEffect(() => {
    if (status !== 'copied') return;
    const timer = setTimeout(() => setStatus('done'), 2400);
    return () => clearTimeout(timer);
  }, [status]);

  async function copyValue() {
    const id = ++attemptRef.current;
    setStatus(undefined);
    try {
      await navigator.clipboard.writeText(value);
      if (id === attemptRef.current) setStatus('copied');
    } catch {
      const target = text.current;
      if (!target || id !== attemptRef.current) return;
      target.focus();
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setStatus('manual');
    }
  }

  return <div className={`pay-field ${reference ? 'pay-ref' : ''}`}>
    <span className="pay-step" aria-hidden="true" data-done={done}>{done ? check : number}</span>
    <span className="pay-label">{label}{reference && <strong>{copy.exact}</strong>}</span>
    <bdi dir="ltr" className="pay-value">{currency && <small>{currency} </small>}<span tabIndex={-1} ref={text}>{value}</span></bdi>
    <span role="status" className={status === 'manual' ? 'pay-manual' : 'sr-only'}>
      {status === 'manual' ? copy.manual : done ? `${label}: ${copy.copied}` : null}
    </span>
    <button type="button" onClick={copyValue} data-copied={status === 'copied'}
      aria-label={reference && status !== 'copied' ? copy.copyRef : `${status === 'copied' ? copy.copied : copy.copy} ${label}`}>
      {status === 'copied' ? check : duplicate}
      {status === 'copied' ? copy.copied : reference ? copy.copyRef : copy.copy}
    </button>
    {(reference || field === 'account' || field === 'iban') &&
      <p className="pay-hint">{reference ? copy.hint : copy.accountHint}</p>}
  </div>;
}

function Frame({ intro, children, after, copy }: {
  intro: ReactNode; children: ReactNode; after?: ReactNode; copy: Copy;
}) {
  return <div className="payment">
    <div className="pay-garden" aria-hidden="true" />
    <section className="pay-intro">
      {intro}
      <div className="pay-deadline">
        <h2><Icon path="M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM12 6v6l4 2" />{copy.deadline}</h2>
        <p><strong>{copy.due}</strong> {copy.late}</p>
      </div>
    </section>
    <div className="pay-paper"><section className="pay-slip">{children}</section></div>
    {after && <section className="pay-after">{after}</section>}
  </div>;
}

function Transfer({ payment, copy, locale, formats, perPerson }: Props & { payment: Payment }) {
  // A slow clipboard rejection must not steal focus from a newer copy action.
  const attempt = useRef(0);
  const { country, format, reference } = payment;
  const { amount, currency } = priceFor(country, format);
  const account = wiseAccounts[currency];
  const details = formatDetails[format];
  const duration = new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(details.minutes);
  const region = new Intl.DisplayNames(locale, { type: 'region' }).of(country);
  const unit = new Intl.DisplayNames(locale, { type: 'currency' }).of(currency);
  const contact = <a href={routeHref('contact', locale)}>{copy.contact}</a>;
  const count = account?.length ?? 0;

  return <Frame copy={copy} intro={<>
    <span className="pay-pending">{copy.pending}</span>
    <h1>{copy.title} <bdi dir="ltr">{currency} {amount}</bdi></h1>
    <p className="pay-session">{formats[format].name} · {duration}{details.perPerson && ` · ${perPerson}`}</p>
    <p>{account ? copy.intro : <>{copy.unavailable} {contact}</>}</p>
    <a href="#sent" className="pay-sent-link">{copy.sentLink}</a>
  </>} after={<>
    <h2 id="sent" tabIndex={-1}><Icon path="M2 5h20v14H2zM2 5l10 8L22 5" />{copy.sent}</h2>
    <p><strong>{copy.once}</strong> {copy.confirmation}</p>
    <p>{copy.mistake} {contact} {copy.report}</p>
  </>}>
    <div className="pay-head"><h2>{copy.details}</h2><p>{region} · {unit}</p></div>
    {account && <div className="pay-group">
      <h3>{copy.recipient}</h3>
      {account.map(([field, value], i) => <TransferField key={field} attemptRef={attempt} copy={copy} number={i + 1} field={field} value={value} />)}
    </div>}
    <div className="pay-group">
      <h3>{account ? copy.enter : copy.summary}</h3>
      <TransferField attemptRef={attempt} copy={copy} number={count + 1} field="amount" value={String(amount)} currency={currency} />
      <TransferField attemptRef={attempt} copy={copy} number={count + 2} field="reference" value={reference} />
    </div>
  </Frame>;
}

/** Consume the return once, even when development mode replays the effect. */
export function PaymentDetails(props: Props) {
  const { locale, copy } = props;
  const [payment, setPayment] = useState<Payment | null>();
  const result = useRef<Payment | null>(undefined);
  useEffect(() => {
    if (result.current === undefined) result.current = takePayment();
    const data = result.current;
    setPayment(data);
    // The two languages load separate documents. Carry only the validated email-link fields.
    const link = document.querySelector<HTMLAnchorElement>('[data-lang-link]');
    if (!data || !link) return;
    const original = link.href;
    const url = new URL(original);
    url.searchParams.set('ref', data.reference);
    url.searchParams.set('country', data.country);
    url.searchParams.set('format', data.format);
    link.href = url.href;
    return () => { link.href = original; };
  }, []);

  if (payment === undefined) return <div className="pay-loading">
    <p role="status">{copy.loading}</p><noscript>{copy.noScript}</noscript>
  </div>;
  if (payment) return <Transfer {...props} payment={payment} />;
  return <Frame copy={copy} intro={<><h1>{copy.missing}</h1><p>{copy.invalid}</p></>}>
    <div className="pay-head"><h2>{copy.recover}</h2></div>
    <ol>{copy.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <p className="pay-note">{copy.avoidDuplicate}</p>
    <p className="pay-back">{copy.newBooking} <a className="solid" href={bookingHref(locale)}>{copy.back}</a></p>
  </Frame>;
}
