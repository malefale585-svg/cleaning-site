// The native range stays the default, including when canvas is unavailable.
export function compare(root) {
  const range = root.querySelector("input");
  const tools = root.previousElementSibling.querySelector(".modes");
  const [slide, wipe] = tools.querySelectorAll("button");
  const dirty = root.querySelector("img + img");
  let canvas, ctx;
  const tip = root.querySelector(".gesture");
  const toggle = root.querySelector(".finish");
  const ring = root.querySelector(".ring");
  let previous, active, finished;
  range.oninput = () => {
    root.style.setProperty("--x", range.value + "%");
    range.setAttribute("aria-valuetext", range.value + "% до уборки");
    root.classList.toggle("all-clean", range.value < 10);
    root.classList.toggle("all-dirty", range.value > 90);
  };
  range.oninput();
  const ready = () => {
    tools.hidden = false;
  };
  if (dirty.naturalWidth) ready();
  else dirty.addEventListener("load", ready, { once: true });

  function reset() {
    canvas.width = innerWidth < 740 ? 900 : 1536;
    canvas.height = Math.round(
      (canvas.width * dirty.naturalHeight) / dirty.naturalWidth,
    );
    ctx.drawImage(dirty, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "destination-out";
    canvas.classList.remove("cleared");
    finished = false;
    toggle.textContent = "Очистить всё";
    tip.hidden = false;
  }
  function end() {
    active = null;
    previous = null;
    ring.hidden = true;
  }
  function mode(on) {
    end();
    root.classList.toggle("wiping", on);
    slide.setAttribute("aria-pressed", String(!on));
    wipe.setAttribute("aria-pressed", String(on));
    toggle.hidden = !on;
    range.disabled = on;
    if (on) reset();
    else {
      canvas.width = 0;
      canvas.remove();
      ctx = canvas = null;
      tip.hidden = true;
    }
  }
  slide.onclick = () => {
    if (canvas) mode(false);
  };
  wipe.onclick = () => {
    if (canvas) return;
    canvas = document.createElement("canvas");
    ctx = canvas.getContext("2d");
    if (!ctx) {
      tools.hidden = true;
      canvas = null;
      return;
    }
    canvas.setAttribute("aria-hidden", "true");
    canvas.onpointerdown = (e) => {
      if (e.button !== 0 || active != null || finished) return;
      active = e.pointerId;
      canvas.setPointerCapture(active);
      sweep(e);
    };
    canvas.onpointermove = sweep;
    canvas.onpointerleave = () => {
      if (active == null) end();
    };
    canvas.onlostpointercapture = (e) => {
      if (e.pointerId === active) end();
    };
    root.append(canvas);
    mode(true);
  };
  toggle.onclick = () => {
    if (finished) {
      reset();
      return;
    }
    end();
    finished = true;
    tip.hidden = true;
    canvas.classList.add("cleared");
    toggle.textContent = "Начать заново";
  };
  root.parentElement.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && canvas) {
      mode(false);
      slide.focus();
    }
  });

  // Stamp a feathered edge into the source image, keeping the trail aligned
  // with the clean layer after resizing, cropping or rotating the phone.
  function sweep(event) {
    if (finished || (active != null && active !== event.pointerId)) return;
    const box = canvas.getBoundingClientRect();
    const scale = Math.max(
      box.width / canvas.width,
      box.height / canvas.height,
    );
    const left = event.clientX - box.left,
      top = event.clientY - box.top;
    const x = (left - box.width / 2) / scale + canvas.width / 2;
    const y = (top - box.height / 2) / scale + canvas.height / 2;
    const size = Math.max(55, Math.min(158, box.width * 0.113));
    ring.hidden = false;
    ring.style.width = 2 * size + "px";
    ring.style.transform =
      "translate3d(" + (left - size) + "px," + (top - size) + "px,0)";
    if (active == null) return;
    tip.hidden = true;
    const radius = size / scale;
    const dx = x - (previous?.x ?? x),
      dy = y - (previous?.y ?? y);
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (radius * 0.18)));
    const feather = ctx.createRadialGradient(0, 0, radius * 0.79, 0, 0, radius);
    feather.addColorStop(0, "black");
    feather.addColorStop(1, "transparent");
    ctx.fillStyle = feather;
    for (let i = 0; i < count; i++) {
      ctx.setTransform(1, 0, 0, 1, x - (dx * i) / count, y - (dy * i) / count);
      ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    }
    previous = { x, y };
  }
}
