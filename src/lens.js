// A compositor-only alternative for devices without fast WebGL.
// The full-size backdrop stays still. Only the small lens moves.
export function lens(root) {
  const el = document.createElement("span");
  el.className = "lens";
  root.append(el);
  const events = new AbortController();
  const opts = { signal: events.signal };
  let pointer = null,
    paused = false,
    frame = 0,
    x,
    y;
  function move(e) {
    if (pointer !== e.pointerId) return;
    x = e.clientX;
    y = e.clientY;
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = root.getBoundingClientRect();
        el.style.transform = `translate3d(${x - box.left}px,${y - box.top}px,0) translate(-50%,-50%) scale(2.1)`;
      });
  }
  function release() {
    pointer = null;
    cancelAnimationFrame(frame);
    frame = 0;
    el.style.transform = "";
    el.classList.remove("held");
  }
  root.addEventListener(
    "pointerdown",
    (e) => {
      if (
        paused ||
        e.button !== 0 ||
        !e.isPrimary ||
        (root.dataset.scene && root.dataset.scene !== "tide")
      )
        return;
      pointer = e.pointerId;
      root.setPointerCapture(pointer);
      el.classList.add("held");
      move(e);
    },
    opts,
  );
  root.addEventListener("pointermove", move, opts);
  root.addEventListener("lostpointercapture", release, opts);
  return {
    pause(value) {
      paused = value;
      release();
      el.hidden = value;
    },
    change: release,
    dispose() {
      events.abort();
      release();
      el.remove();
    },
  };
}
