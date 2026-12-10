import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

import { CATEGORY_INDEX, COMPONENT_COUNT } from './galleryData';
import { SectionHead } from './galleryBits';

/* ═══════════════════════════════════════════════════════════════════
   Index - the whole archive written out.

   The reference's infinite wall only works because its content is
   images; a component library's equivalent is the list. Every
   category, every component, every one a link.

   Each block carries the id the footer and nav jump to.
   ═══════════════════════════════════════════════════════════════════ */
export function TopicsIndex() {
  return (
    <section
      id="index"
      className="mx-auto w-full max-w-[1680px] px-4 pt-20 pb-24 sm:px-8 md:pt-24 xl:px-16"
    >
      <SectionHead
        title="Everything in the archive."
        sub={`${COMPONENT_COUNT} components across ${CATEGORY_INDEX.length} categories. One file each, no package to install.`}
        action={
          <Link to="/components" className="g-btn-ghost">
            Open the browser
            <ArrowUpRight size={16} strokeWidth={2.5} />
          </Link>
        }
      />

      <div className="mt-14 grid grid-cols-1 gap-x-14 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {CATEGORY_INDEX.map((cat) => (
          <div key={cat.id} id={cat.anchor} className="scroll-mt-28">
            <div className="flex items-baseline justify-between gap-3 border-b border-[var(--g-line)] pb-2.5">
              <h3 className="text-[16px] font-bold tracking-[-0.02em] text-[var(--g-ink)]">
                {cat.label}
              </h3>
              <span className="g-meta">{cat.count}</span>
            </div>

            <ul className="mt-1">
              {cat.items.map((item, i) => (
                <li key={item.slug}>
                  <Link to={`/components/${item.slug}`} className="g-index-row">
                    <span className="g-index-name">
                      {item.title}
                      {item.isNew ? (
                        <span className="ml-2 align-middle text-[11px] font-bold text-[var(--g-ac-700)]">
                          NEW
                        </span>
                      ) : null}
                    </span>
                    <span className="g-num">{String(i + 1).padStart(2, '0')}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TopicsIndex;
