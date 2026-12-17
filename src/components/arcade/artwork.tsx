import type { ReactNode } from 'react';
import Image from 'next/image';
import type { Dictionary } from '../../content/en';
import type { Locale } from '../../lib/locale';
import { availability } from '../../lib/booking-rules';
import { routeHref } from '../../lib/routes';

export function Artwork({ home, brand, locale, children }: Pick<Dictionary, 'home' | 'brand'> & {locale: Locale; children: ReactNode}) {
  const prices = <>{home.prices}
    <svg className="icon forward" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
  </>;
  return <>
  <div className="sky" data-zone="" aria-hidden="true" inert>
    <div className="sunbeams loop" data-light-mode="cycle"></div>
    <div className="moonlight" data-light-mode="cycle"></div>
    <div className="lattice"></div>
    <div className="sweep loop"></div>
    <div className="harvest" data-bloom="3"></div>
    <div className="sun"></div>
    <div className="trellis"><i data-bloom="3"></i><i data-bloom="2"></i><i data-bloom="1"></i><i data-bloom="3"></i></div>
  </div>
  <div className="ground" aria-hidden="true" inert>
    <div className="ruins"></div>
    <div className="meadow" data-zone="" data-stage="0">
      <div className="breeze loop"><i className="tuft"></i><i className="tuft"></i><i className="tuft"></i></div>
      <div className="breeze loop"><i className="tuft"></i><i className="tuft"></i></div>
    </div>
    <div className="evening" data-light-mode="cycle"></div>
    <div className="brood" data-bloom="3" data-zone="">
      <i className="fly loop"></i><i className="fly loop"></i><i className="fly loop"></i>
    </div>
  </div>
  <div className="burrow" aria-hidden="true" data-light-mode="cycle" inert>
    <svg width="0" height="0" aria-hidden="true" focusable="false"><defs>
      <filter id="moonlit" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values=".54 0 0 0 .05  0 .63 0 0 .095  0 0 .74 0 .17  0 0 0 1 0"/></filter>
    </defs></svg>
    <div className="rabbit" hidden>
      <i className="low"></i><i className="leap"></i><i className="land"></i><span className="sign"></span>
    </div>
    <i className="fringe"></i>
  </div>
  <div className="scene">
    <header className="title" data-light-mode="cycle">
      <h1 className="title-words">{home.titleFirst} <span className="second">{home.titleSecond}</span></h1>
      <p className="lead">{home.lead}</p>
      <p className="parents">
        <svg className="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 20v-2a6 6 0 0 1 12 0v2m2-16a3 3 0 0 1 0 6m1 3q3 1 3 5v2"/></svg>
        {home.policy}
      </p>
      {availability.formatsFor().length ? <button className="solid prices" data-goto="formats" aria-controls="chamber">{prices}</button>
        : <a className="solid prices" href={`${routeHref('services', locale)}#rates`}>{prices}</a>}
    </header>

    <div className="portal-set">
      <div className="sundial">
        <span hidden id="cycle" >{home.cycle}</span>
        <button className="orb solar" data-light="day" aria-label={home.day} aria-pressed="false" aria-describedby="cycle">
          <svg className="icon" aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="16" r="7" fill="currentColor" stroke="none"/><path d="M16 2v4m0 20v4M2 16h4m20 0h4M6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3"/></svg>
        </button>
        <button className="orb lunar" data-light="night" aria-label={home.night} aria-pressed="false" aria-describedby="cycle">
          <svg className="icon" aria-hidden="true" viewBox="0 0 32 32"><path d="M26 21a12 12 0 1 1-14-16 12.4 12.4 0 0 0 14 16ZM22 4l1 4 4 1-4 1-1 4-1-4-4-1 4-1z" fill="currentColor" stroke="none"/></svg>
        </button>
        <button className="motion-toggle" data-motion-toggle="" aria-pressed="false" aria-label={home.pause} data-pause={home.pause} data-resume={home.resume} hidden><span className="motion-icon" aria-hidden="true"></span></button>
      </div>
      <div className="station"><div className="flight">
      <div className="arch" data-zone="">
          <div className="radiance" aria-hidden="true" inert></div>
          <div className="hedge" aria-hidden="true" inert><i></i><i></i></div>
          <div className="door" id="portal" data-zone="" role="region" aria-label={home.portal}>
            <div className="depth" aria-hidden="true" inert>
              <div className="beyond"><i className="far-door"></i></div>
              <div className="sunwell loop" data-light-mode="cycle"></div>
              <div className="moongate" data-light-mode="cycle"></div>
              <div className="galleries"><i></i><i></i><i></i></div>
              <div className="shafts"></div>
              <div className="motes loop"></div>
              <div className="pool"><i className="loop"></i></div>
              <div className="pulse"></div>
            </div>

            <div className="controller" data-zone="">
              <span className="cradle">
                <span className="float loop"><span className="tilt"><span className="rig">
                  <span className="pad" aria-hidden="true">
                  <span className="sprout" data-key="shoot"><i className="stem"></i><i className="leaf west"></i><i className="leaf east"></i><i className="leaf crown"></i></span>
                  <Image loading="eager" className="shell" src="/arcade/controller.webp" width="420" height="411" alt="" draggable={false} />
                  <i className="key" data-key="up"></i><i className="key" data-key="right"></i><i className="key" data-key="down"></i><i className="key" data-key="left"></i>
                  <i className="key face" data-key="y"></i><i className="key face" data-key="b"></i><i className="key face" data-key="a"></i><i className="key face" data-key="x"></i>
                  <span className="caps"><i className="stick" data-key="l"></i><i className="stick" data-key="r"></i></span>
                  </span>
                  <button className="emblem start" id="start" data-key="start" data-emblem="" aria-controls="chamber" aria-describedby="play-keys" aria-label={`${home.start}: ${home.pressLabel}`}><span>{home.start}</span></button>
                </span></span></span>
              </span>
              <label className="press" htmlFor="start" aria-hidden="true">{home.press}</label>
            </div>
            <div className="lamp" aria-hidden="true" inert><i className="loop"></i></div>
          </div>
          <Image loading="eager" className="masonry" src="/arcade/gate.webp" width="644" height="755" fetchPriority="high" alt="" />
          <div className="moss" aria-hidden="true" inert data-stage="0"><div className="patch"></div></div>
          <div className="shoots" aria-hidden="true" inert><i data-bloom="1"></i><i data-bloom="2"></i><i data-bloom="3"></i><i data-bloom="3"></i></div>
          <div className="curb" aria-hidden="true" data-bloom="3"></div>
          <div className="moonshade" aria-hidden="true" data-light-mode="cycle"></div>
            <svg className="tagline" viewBox="0 0 882 455" role="img" aria-label={brand.tagline}>
            <defs><path id="tag-curve" d="M 84,430 A 357,337 0 0,1 798,430"/></defs>
            <text direction={locale === 'ar' ? 'rtl' : 'ltr'}><textPath href="#tag-curve" startOffset="50%" textAnchor="middle">{brand.tagline}</textPath></text>
          </svg>
          <div className="jewels" aria-hidden="true" data-stage="0"><i></i><i></i><i></i></div>
          <div className="swarm" aria-hidden="true" data-light-mode="cycle" data-zone="" inert>
            <i className="fly loop"></i><i className="fly loop"></i><i className="fly loop"></i><i className="fly loop"></i>
          </div>
      </div>
      <nav className="steps" aria-label={home.stepsLabel}>
        <button className="step is-next" data-step="how" data-zone="" aria-controls="chamber" aria-describedby="next-step">
          <span className="socket loop" aria-hidden="true">
            <span className="order">1</span>
            <span className="cap"><svg className="icon" viewBox="0 0 24 24"><path d="M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14"/></svg></span>
            <span className="check"></span>
          </span>
          <span className="detail">{home.steps.how.first} <span>{home.steps.how.second}</span></span>
          <span className="short-label" aria-hidden="true">{home.steps.how.first} {home.steps.how.second}</span>
        </button>
        <button className="step" data-step="formats" data-zone="" aria-controls="chamber">
          <span className="socket loop" aria-hidden="true">
            <span className="order">2</span>
            <span className="cap"><svg className="icon" viewBox="0 0 24 24"><path d="M12 7.5a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0M2 20v-1a6.5 6.5 0 0 1 13 0v1m0-16a3.5 3.5 0 0 1 0 7m2 2q5 1 5 7"/></svg></span>
            <span className="check"></span>
          </span>
          <span className="detail">{home.steps.formats.first} <span>{home.steps.formats.second}</span></span>
          <span className="short-label" aria-hidden="true">{home.steps.formats.first} {home.steps.formats.second}</span>
        </button>
        <button className="step" data-step="book" data-zone="" aria-controls="chamber">
          <span className="socket loop" aria-hidden="true">
            <span className="order">3</span>
            <span className="cap"><svg className="icon" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4"/></svg></span>
            <span className="check"></span>
          </span>
          <span className="detail">{home.steps.book.first} <span>{home.steps.book.second}</span></span>
          <span className="short-label" aria-hidden="true">{home.steps.book.first} {home.steps.book.second}</span>
        </button>
      </nav>
      </div></div>
    </div>
  {children}</div>
  </>
}
