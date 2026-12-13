/**
 * The scroll experience is an entrance, not a chapter. Once its handoff has
 * played out the door shuts behind the visitor: upward travel is refused at
 * that line, and the only way back into the intro is reloading the page —
 * which restarts the whole thing from the top.
 *
 * This module is the one piece of state shared between the experience (which
 * owns the door) and the rest of the site (which has to respect it — the
 * footer's "back to top" button, for instance, must not scroll past it).
 */

type ScrollGate = {
  /** True once the handoff has completed and the door is shut. */
  locked: boolean;
  /** Scroll offset, in pixels, that the door sits at. */
  top: number;
};

export const scrollGate: ScrollGate = { locked: false, top: 0 };

/**
 * Where "back to top" should actually land: the door, not the document.
 * Returns 0 while the intro is still reachable.
 */
export const gateTop = () => (scrollGate.locked ? scrollGate.top : 0);
