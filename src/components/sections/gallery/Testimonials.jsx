import React from 'react';
import { MessageSquarePlus, Quote } from 'lucide-react';

import { REPO_URL, TESTIMONIALS, TESTIMONIAL_SLOTS, X_URL } from './galleryData';
import { Reveal } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Testimonials.

   The wall is empty, and it says so. Nobody has sent one yet, and a
   made-up quote attributed to a plausible-sounding developer is not
   a placeholder - it is a fabricated endorsement, and it would be
   the one dishonest thing on a page whose whole argument is that you
   can check every claim on it by clicking a component.

   So this band does what the sponsor band does: it shows the open
   slots. That is a weaker page today and an honest one, and the
   moment a real quote exists it drops into galleryData.TESTIMONIALS
   and takes a slot's place with no change here.
   ═══════════════════════════════════════════════════════════════════ */

function Card({ item }) {
  const body = (
    <>
      <Quote className="g-tm-mark" size={17} aria-hidden="true" />
      <p className="g-tm-quote">{item.quote}</p>

      <span className="g-tm-who">
        {item.avatar ? (
          <img className="g-tm-face" src={item.avatar} alt="" />
        ) : (
          <span className="g-tm-face g-tm-face--blank" aria-hidden="true">
            {item.name.slice(0, 1)}
          </span>
        )}
        <span>
          <b>{item.name}</b>
          <i>{item.handle ?? item.role}</i>
        </span>
      </span>
    </>
  );

  /* Linked to its source where there is one, so the quote can be
     checked rather than taken on trust. */
  return item.href ? (
    <a className="g-tm g-tm--filled" href={item.href} target="_blank" rel="noopener noreferrer">
      {body}
    </a>
  ) : (
    <figure className="g-tm g-tm--filled">{body}</figure>
  );
}

function Slot() {
  return (
    <div className="g-tm g-tm--open" aria-hidden="true">
      <Quote className="g-tm-mark" size={17} />
      <p className="g-tm-quote g-tm-quote--open">Open slot.</p>
      <span className="g-tm-who">
        <span className="g-tm-face g-tm-face--blank" />
        <span>
          <b>Your name</b>
          <i>@you</i>
        </span>
      </span>
    </div>
  );
}

export function Testimonials() {
  const empty = TESTIMONIALS.length === 0;
  const slots = Math.max(0, TESTIMONIAL_SLOTS - TESTIMONIALS.length);

  return (
    <section
      id="testimonials"
      className="mx-auto w-full max-w-[1240px] px-4 pb-24 sm:px-8 md:pb-32"
    >
      <Reveal>
        <div className="g-bn-head">
          <div>
            <p className="g-eyebrow">Testimonials</p>
            <h2 className="g-bn-title">
              {empty ? 'Nobody has said anything yet.' : 'What people are building.'}
            </h2>
          </div>
          <p className="g-bn-lede">
            {empty
              ? 'This wall stays empty until someone real fills it. If the library saved you an afternoon, say so and it goes up here.'
              : 'Sent by people who shipped something with it.'}
          </p>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="g-tm-wall">
          {TESTIMONIALS.map((item) => (
            <Card key={item.name} item={item} />
          ))}
          {Array.from({ length: slots }, (_, i) => (
            <Slot key={`slot-${i}`} />
          ))}
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div className="g-tm-act">
          <a
            className="g-btn"
            href={`${REPO_URL}/issues/new`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageSquarePlus size={16} strokeWidth={2.2} aria-hidden="true" />
            Send a testimonial
          </a>
          <a
            className="g-btn-ghost"
            href={X_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Or say it on X
          </a>
        </div>
      </Reveal>
    </section>
  );
}

export default Testimonials;
