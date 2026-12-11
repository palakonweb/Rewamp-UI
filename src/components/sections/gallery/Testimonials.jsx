import React from 'react';
import { MessageSquarePlus, Quote } from 'lucide-react';

import { REPO_URL, TESTIMONIALS, TESTIMONIAL_SLOTS, X_URL } from './galleryData';
import { Reveal } from './galleryBits';
import { TestimonialWall } from './TestimonialWall';

/* ═══════════════════════════════════════════════════════════════════
   Testimonials.

   Real replies to the launch post, set as cards and each linked to
   the post it came from, so a reader can check any of them in a
   click. Nothing here is written for the page: a made-up quote
   attributed to a plausible-sounding developer would be the one
   dishonest thing on a page whose whole argument is that every
   claim on it can be checked by clicking a component.

   Whatever is left over after the real ones is drawn as an open
   slot, so the wall still says plainly how much of it is filled.
   ═══════════════════════════════════════════════════════════════════ */

function Card({ item }) {
  /* A captured post, shown as the post. The quote still lives in the
     data: it is this image's alternative text, so the card says the
     same thing to a screen reader as it does on screen. */
  if (item.shot) {
    return (
      <a
        className="g-tm g-tm--filled g-tm--shot"
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        <img
          src={item.shot}
          width={item.shotSize?.[0]}
          height={item.shotSize?.[1]}
          loading="lazy"
          decoding="async"
          alt={`${item.name} (${item.handle}) on X: \u201c${item.quote}\u201d`}
        />
      </a>
    );
  }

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
      className="g-band mx-auto w-full max-w-[1240px] px-4 sm:px-8"
    >
      <Reveal>
        <div className="g-bn-head">
          <div>
            <p className="g-eyebrow">Testimonials</p>
            <h2 className="g-bn-title">
              {empty ? 'Nobody has said anything yet.' : 'What people said on launch day.'}
            </h2>
          </div>
          <p className="g-bn-lede">
            {empty
              ? 'This wall stays empty until someone real fills it. If the library saved you an afternoon, say so and it goes up here.'
              : 'Replies to the launch post on X, quoted as written. Every card opens the post it came from. Yours goes up here next.'}
          </p>
        </div>
      </Reveal>

      {/* Three columns, drifting. The open slots are the empty state
          only: once real posts are on the wall, the invitation is
          the action under it, not a row of blanks. */}
      <Reveal delay={80}>
        {empty ? null : <TestimonialWall items={TESTIMONIALS} />}
      </Reveal>

      {empty ? (
        <Reveal delay={120}>
          <div className="g-tm-wall">
            {Array.from({ length: slots }, (_, i) => (
              <Slot key={`slot-${i}`} />
            ))}
          </div>
        </Reveal>
      ) : null}

      <Reveal delay={140}>
        <div className="g-tm-act">
          <a
            className="g-btn g-spark"
            href={`${REPO_URL}/issues/new`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageSquarePlus size={16} strokeWidth={2.2} aria-hidden="true" />
            Send a testimonial
          </a>
          <a
            className="g-btn-ghost g-spark g-spark--dark"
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
