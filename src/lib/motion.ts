import gsap from "gsap";

/** Shared motion tokens, so every animation in the app moves the same way. */
export const DURATION = { fast: 0.14, standard: 0.2, panel: 0.28, enter: 0.42 };
export const EASE = { out: "expo.out", in: "power2.in" };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Done = () => void;

// Vue <Transition :css="false"> hooks. With reduced motion they finish at
// once, so content never waits on an animation.

/** Soft vertical swap, used for the track title block. */
export const fadeSwap = {
  onEnter(el: Element, done: Done) {
    if (prefersReducedMotion()) return done();
    gsap.fromTo(
      el,
      { opacity: 0, y: 6 },
      {
        opacity: 1,
        y: 0,
        duration: DURATION.standard,
        ease: EASE.out,
        clearProps: "opacity,transform",
        onComplete: done,
      },
    );
  },
  onLeave(el: Element, done: Done) {
    if (prefersReducedMotion()) return done();
    gsap.to(el, {
      opacity: 0,
      y: -6,
      duration: DURATION.standard,
      ease: EASE.in,
      onComplete: done,
    });
  },
};

/** Quick scale-and-fade, used when an icon swaps (play / pause). */
export const iconPop = {
  onEnter(el: Element, done: Done) {
    if (prefersReducedMotion()) return done();
    gsap.fromTo(
      el,
      { opacity: 0, scale: 0.6 },
      {
        opacity: 1,
        scale: 1,
        duration: DURATION.fast,
        ease: EASE.out,
        clearProps: "opacity,transform",
        onComplete: done,
      },
    );
  },
  onLeave(el: Element, done: Done) {
    if (prefersReducedMotion()) return done();
    gsap.to(el, {
      opacity: 0,
      scale: 0.6,
      duration: DURATION.fast,
      ease: EASE.in,
      onComplete: done,
    });
  },
};

/** Fades the outgoing list; the incoming one animates its own rows. */
export const listSwap = {
  onEnter(_el: Element, done: Done) {
    done();
  },
  onLeave(el: Element, done: Done) {
    if (prefersReducedMotion()) return done();
    gsap.to(el, {
      opacity: 0,
      duration: DURATION.fast,
      ease: EASE.in,
      onComplete: done,
    });
  },
};

const rowIn = (el: Element, done: Done, delay = 0) => {
  if (prefersReducedMotion()) return done();
  gsap.fromTo(
    el,
    { opacity: 0, y: 8 },
    {
      opacity: 1,
      y: 0,
      delay,
      duration: DURATION.enter,
      ease: EASE.out,
      clearProps: "opacity,transform",
      onComplete: done,
    },
  );
};

/** Hooks for the playlist <TransitionGroup :css="false">. */
export const rows = {
  onEnter: (el: Element, done: Done) => rowIn(el, done),
  // First paint and playlist switches cascade using each row's --i index.
  onAppear: (el: Element, done: Done) => {
    const i = Number((el as HTMLElement).style.getPropertyValue("--i")) || 0;
    rowIn(el, done, i * 0.03);
  },
  onLeave(el: Element, done: Done) {
    if (prefersReducedMotion()) return done();
    const row = el as HTMLElement;
    // Take the row out of the flow so the rows below can glide up at once.
    const { offsetTop, offsetLeft, offsetWidth } = row;
    row.classList.add("is-leaving");
    Object.assign(row.style, {
      position: "absolute",
      top: `${offsetTop}px`,
      left: `${offsetLeft}px`,
      width: `${offsetWidth}px`,
    });
    gsap.to(row, {
      opacity: 0,
      x: -16,
      duration: DURATION.standard,
      ease: EASE.in,
      onComplete: done,
    });
  },
};

/**
 * FLIP for a list: call `snapshot()` just before the DOM updates and `play()`
 * right after. Rows that changed position start from their old spot and glide.
 */
export const useListFlip = (list: () => Element | null | undefined) => {
  let before = new Map<Element, number>();

  const rowsOf = () =>
    Array.from(list()?.children ?? []).filter(
      (el) => !el.classList.contains("is-leaving"),
    );

  const snapshot = () => {
    before = new Map(rowsOf().map((el) => [el, el.getBoundingClientRect().top]));
  };

  const play = () => {
    if (prefersReducedMotion()) return;
    for (const el of rowsOf()) {
      const from = before.get(el);
      if (from === undefined) continue;
      const delta = from - el.getBoundingClientRect().top;
      if (Math.abs(delta) < 1) continue;
      gsap.fromTo(
        el,
        { y: delta },
        {
          y: 0,
          duration: DURATION.enter,
          ease: EASE.out,
          clearProps: "transform",
          overwrite: "auto",
        },
      );
    }
    before.clear();
  };

  return { snapshot, play };
};
