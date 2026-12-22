import React, { useRef } from 'react';
import { Plus } from 'lucide-react';

import { COMPONENT_COUNT } from './galleryData';
import { categories } from '../docsRegistry';
import { buildFaq } from './faqData';
import { Reveal } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   FAQ.

   Native <details>/<summary> rather than a JS accordion: every answer
   is in the DOM from the first render (so it is findable with Ctrl-F
   and readable by crawlers), it opens with the keyboard with no
   wiring, and it keeps working if the app's JS is slow to arrive.

   The questions are the ones people actually search for a library
   like this by - free?, commercial?, npm or copy-paste?, Next.js? -
   and the same text is written into index.html as FAQPage JSON-LD at
   build time. Edit them in ./faqData.js, not here.
   ═══════════════════════════════════════════════════════════════════ */

const FAQ = buildFaq({
  count: COMPONENT_COUNT,
  categories: categories.map((c) => c.name),
});

function Answer({ text, code }) {
  if (!code || !text.includes(code)) return <p className="g-faq-a">{text}</p>;

  /* The command is set as code inside the sentence it belongs to. */
  const [before, after] = text.split(code);
  return (
    <p className="g-faq-a">
      {before}
      <code className="g-faq-code">{code}</code>
      {after}
    </p>
  );
}

/* Native <details> snaps open. This eases its height instead, both
   ways, with the Web Animations API on the element itself - the
   answer stays in the DOM and in a real <details>, so crawlers,
   Ctrl-F and no-JS readers see exactly what they did before. With
   reduced motion asked for, it falls back to the native snap. */
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function FaqItem({ item }) {
  const ref = useRef(null);
  const anim = useRef(null);

  const onClick = (e) => {
    const el = ref.current;
    if (!el?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();

    const summary = el.querySelector('summary');
    const from = el.offsetHeight;
    const closing = el.open && el.dataset.closing !== 'true';

    anim.current?.cancel();
    el.style.overflow = 'hidden';

    let to;
    if (closing) {
      el.dataset.closing = 'true';
      to = summary.offsetHeight;
    } else {
      delete el.dataset.closing;
      el.open = true;
      to = el.scrollHeight;
      /* A closed <details> skips styling its content, so a CSS
         transition has nothing to start from: fade the answer in here. */
      el.querySelector('.g-faq-a')?.animate(
        [
          { opacity: 0, transform: 'translateY(-6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, delay: 60, easing: EASE, fill: 'backwards' }
      );
    }

    const a = el.animate(
      { height: [`${from}px`, `${to}px`] },
      { duration: closing ? 320 : 420, easing: EASE }
    );
    anim.current = a;
    a.onfinish = () => {
      if (closing) el.open = false;
      delete el.dataset.closing;
      el.style.overflow = '';
      anim.current = null;
    };
  };

  return (
    <details ref={ref} className="g-faq-item">
      <summary className="g-faq-q" onClick={onClick}>
        <h3>{item.q}</h3>
        <Plus className="g-faq-icon" size={18} strokeWidth={2.2} aria-hidden="true" />
      </summary>
      <Answer text={item.a} code={item.code} />
    </details>
  );
}

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="g-band mx-auto w-full max-w-[1240px] px-4 sm:px-8"
    >
      <Reveal>
        <div className="g-bn-head">
          <p className="g-eyebrow">FAQ</p>
          <h2 id="faq-title" className="g-bn-title">
            Questions, answered.
          </h2>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="g-faq">
          {FAQ.map((item) => (
            <FaqItem key={item.q} item={item} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export default Faq;
