import type { PointerEvent } from "react";
// Keep the source in the layout and move it visually until release.
export function drag<T>(
  value: T,
  choose: (v: T) => void,
  drop: (v: T, target: string) => void,
) {
  return {
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (!e.isPrimary || e.button !== 0) return;
      const button = e.currentTarget;
      const x = e.clientX,
        y = e.clientY;
      let moving = false;
      button.setPointerCapture(e.pointerId);
      button.onpointermove = (ev) => {
        const dx = ev.clientX - x,
          dy = ev.clientY - y;
        if (!moving && Math.hypot(dx, dy) < 7) return;
        moving = true;
        button.style.transform = "translate(" + dx + "px," + dy + "px)";
        button.style.zIndex = "5";
        button.style.pointerEvents = "none";
      };
      function reset() {
        button.onpointermove = null;
        button.onpointerup = null;
        button.onpointercancel = null;
        button.style.transform =
          button.style.pointerEvents =
          button.style.zIndex =
            "";
      }
      button.onpointercancel = reset;
      button.onpointerup = (ev) => {
        if (!moving) return reset();
        const dest = document
          .elementFromPoint(ev.clientX, ev.clientY)
          ?.closest<HTMLElement>("[data-drop]");
        reset();
        button.addEventListener("click", (event) => event.stopPropagation(), {
          once: true,
        });
        if (dest?.dataset.drop) drop(value, dest.dataset.drop);
      };
    },
    onClick: () => choose(value),
  };
}
