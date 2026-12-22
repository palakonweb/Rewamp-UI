import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Plus } from 'lucide-react';

import '../styles/gallery.css';

import { PillNav } from '../components/landing/PillNav';
import { DitherFooter } from '../components/landing/DitherFooter';
import { Reveal } from '../components/landing/galleryBits';
import { useLightTheme } from '../lib/siteTheme';
import {
  COMPONENT_COUNT,
  CATEGORY_COUNT,
  REPO_URL,
  X_URL,
  COFFEE_URL,
  SPONSOR_CHECKOUT_URL,
  SPONSOR_PRICE,
  SPONSOR_PRICE_LABEL,
  SPONSOR_SLOT_COUNT,
} from '../components/landing/galleryData';

/* ═══════════════════════════════════════════════════════════════════
   /sponsor - the offer, written out.

   Nothing on the site links to the payment form. Every "become a
   sponsor" action on the landing page, in the nav and in the docs rail
   lands here, and the checkout is one deliberate click from this page
   alone: a reader who clicks "Sponsor" wants to know what a slot is
   and what it costs before a card field appears.

   Five slots, $50 a month each. The page says only what is true today:
   the slots are empty, the audience numbers are not quoted because
   there is no traffic report to back them, and what a sponsor gets is
   a placement and a line in the repo - nothing about reach that would
   have to be invented.
   ═══════════════════════════════════════════════════════════════════ */

const SLOTS = Array.from({ length: SPONSOR_SLOT_COUNT }, (_, i) => ({ id: i + 1 }));
const OPEN = SLOTS.filter((s) => !s.name).length;

/* What a slot actually is. Each line is a thing that exists on the
   site today, not a projection. */
const INCLUDED = [
  'Your logo in the sponsor row on the landing page, linked to your site.',
  'The same logo in the sponsor rail beside every page of the docs.',
  'A line in the repository README, under Sponsors.',
  'A thank-you post from @palakonweb when your slot goes live.',
  'The component library stays free and MIT licensed for everyone.',
];

const FAQ = [
  {
    q: 'What am I actually buying?',
    a: `A placement, billed monthly. ${SPONSOR_PRICE_LABEL}, one of ${SPONSOR_SLOT_COUNT} slots, for as long as you keep it. There is no contract and no minimum term.`,
  },
  {
    q: 'How many people will see it?',
    a: 'Honestly: not enough to quote a number at you yet. The library is new. Sponsor it because you want it to exist, and treat the placement as the thank-you rather than the reason.',
  },
  {
    q: `Is there something smaller than $${SPONSOR_PRICE}?`,
    a: 'Yes - buy me a coffee instead. It is a one-off, there is no placement attached to it, and it is genuinely welcome.',
  },
  {
    q: 'Can I cancel?',
    a: 'Any time, from the receipt email. The slot stays live until the end of the period you have paid for, then it reopens.',
  },
  {
    q: 'How do I send my logo?',
    a: 'After checkout, reply to the receipt or message @palakonweb on X with an SVG or a transparent PNG and the URL it should link to. Placement usually goes up the same day.',
  },
  {
    q: 'Who handles the payment?',
    a: 'Dodo Payments, as merchant of record. Card details never touch this site, and they handle the invoice and any tax on it.',
  },
];

function Slot({ n }) {
  return (
    <div className="g-sp-slot g-spn-slot" aria-hidden="true">
      <Plus size={19} strokeWidth={1.6} />
      <span className="g-spn-slot-n">{String(n).padStart(2, '0')}</span>
    </div>
  );
}

export function SponsorPage() {
  /* Locked light like the landing page, <html> included. */
  useLightTheme();

  /* Arrived from a link halfway down the landing page: start at the top,
     since scroll restoration is manual app-wide (see App.jsx). */
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="rw-gallery min-h-dvh bg-[var(--g-bg)]">
      {/* The nav is absolutely positioned over whatever it sits on, so
          the head band carries the padding it needs to clear it. */}
      <div className="relative">
        <PillNav />

        <main>
          <header className="g-spn-head">
            <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-8">
              <Reveal>
                <p className="g-eyebrow">Sponsorship</p>
                <h1 className="g-spn-title">
                  {SPONSOR_SLOT_COUNT} slots. ${SPONSOR_PRICE} a month.
                </h1>
              </Reveal>

              <Reveal delay={60}>
                <p className="g-spn-lede">
                  RewampUI is {COMPONENT_COUNT} components across {CATEGORY_COUNT} categories,
                  free and MIT licensed, built by one person. Sponsoring puts your mark on the
                  site and keeps the whole thing free to copy, paste and ship.
                </p>
              </Reveal>

              <Reveal delay={100}>
                <div className="g-spn-act">
                  <a className="g-btn g-spark" href={SPONSOR_CHECKOUT_URL}>
                    Take a slot &middot; {SPONSOR_PRICE_LABEL}
                    <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                  <a
                    className="g-btn-ghost g-spark g-spark--dark"
                    href={X_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ask a question first
                  </a>
                </div>
              </Reveal>

              <Reveal delay={140}>
                <p className="g-spn-note">
                  Checkout is handled by Dodo Payments on their own page. Nothing is charged
                  until you confirm it there.
                </p>
              </Reveal>
            </div>
          </header>

          {/* The slots themselves, open and labelled as open. */}
          <section className="g-spn-band mx-auto w-full max-w-[1240px] px-4 sm:px-8">
            <Reveal>
              <p className="g-spn-rowhead">
                {OPEN} of {SLOTS.length} open. Yours would sit in this row, on every page.
              </p>
            </Reveal>
            <Reveal delay={60}>
              <div className="g-sp-row">
                {SLOTS.map((slot) => (
                  <Slot key={slot.id} n={slot.id} />
                ))}
              </div>
            </Reveal>
          </section>

          {/* What the money buys, and the one action that leaves. */}
          <section className="g-spn-band mx-auto w-full max-w-[1240px] px-4 sm:px-8">
            <Reveal>
              <div className="g-spn-card">
                <div className="g-spn-price">
                  <p className="g-eyebrow">One slot</p>
                  <p className="g-spn-fig">
                    <b>${SPONSOR_PRICE}</b>
                    <i>per month</i>
                  </p>
                  <p className="g-spn-price-sub">
                    Billed monthly. Cancel any time, keep the slot until the period ends.
                  </p>
                  <a className="g-btn g-spark g-spn-buy" href={SPONSOR_CHECKOUT_URL}>
                    Continue to checkout
                    <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                  <p className="g-spn-note g-spn-note--tight">
                    You will be taken to Dodo Payments, the merchant of record.
                  </p>
                </div>

                <ul className="g-spn-list">
                  {INCLUDED.map((line) => (
                    <li key={line}>
                      <Check size={15} strokeWidth={2.4} aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </section>

          {/* Where it goes. Short, and specific enough to be checkable. */}
          <section className="g-spn-band mx-auto w-full max-w-[1240px] px-4 sm:px-8">
            <Reveal>
              <div className="g-bn-head">
                <div>
                  <p className="g-eyebrow">Where it goes</p>
                  <h2 className="g-bn-title">Hosting, fonts, and the hours.</h2>
                </div>
                <p className="g-bn-lede">
                  The site costs money to run and the components cost evenings to build. Five
                  slots at ${SPONSOR_PRICE} covers the running costs and buys back a day a month
                  to build the next batch. Everything built stays MIT licensed and free -
                  sponsorship does not buy a private tier, and there isn&apos;t one.
                </p>
              </div>
            </Reveal>
          </section>

          <section className="g-spn-band g-spn-band--last mx-auto w-full max-w-[1240px] px-4 sm:px-8">
            <Reveal>
              <p className="g-eyebrow">Questions</p>
            </Reveal>
            <div className="g-spn-faq">
              {FAQ.map((item, i) => (
                <Reveal key={item.q} delay={40 * i}>
                  <div className="g-spn-qa">
                    <h3>{item.q}</h3>
                    <p>{item.a}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={80}>
              <p className="g-spn-tail">
                Not ready to pay for it?{' '}
                <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                  Star the repository
                </a>
                ,{' '}
                <a href={COFFEE_URL} target="_blank" rel="noopener noreferrer">
                  buy me a coffee
                </a>{' '}
                or <Link to="/components">use the components</Link>. All three help.
              </p>
            </Reveal>
          </section>
        </main>
      </div>

      <DitherFooter />
    </div>
  );
}

export default SponsorPage;
