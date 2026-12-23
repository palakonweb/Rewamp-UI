import React, { useEffect, useRef } from 'react';

/* ═══════════════════════════════════════════════════════════════════
   ClipVideo - a recorded component, looping, only while it is seen.

   preload="none" with a poster: the poster is a small JPEG, and the
   video is not fetched at all until the card first comes near the
   screen - the gallery has over a hundred of these, and a visitor
   scrolls past most of them.

   Plays while near the viewport and the tab is visible, pauses
   otherwise, so the number of decoding videos is what is on screen.
   Under prefers-reduced-motion it never plays: the poster is the
   component, standing still.

   Decorative: the card around it names the component, so the video
   is hidden from assistive tech rather than labelled twice.

   onFail fires if the clip cannot be loaded - not uploaded yet, or
   the server's R2 credentials missing - so the card can mount the
   live component instead of showing an empty frame.
   ═══════════════════════════════════════════════════════════════════ */

export function ClipVideo({ src, poster, className = '', onFail }) {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return undefined;
    // React sets `muted` as a property on mount only; autoplay
    // policies read the property, so make sure it is set.
    video.muted = true;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;

    const sync = () => {
      if (near && !still.matches && !document.hidden) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const watch = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        sync();
      },
      { rootMargin: '200px 0px' }
    );
    watch.observe(video);
    still.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);

    return () => {
      watch.disconnect();
      still.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      key={src}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      className={className}
      onError={onFail}
    />
  );
}

export default ClipVideo;
