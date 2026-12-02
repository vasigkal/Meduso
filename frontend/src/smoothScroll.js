const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let target = window.scrollY;
let position = window.scrollY;
let animationFrame = null;
let lastFrameTime = 0;

function stopScrolling() {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
  target = window.scrollY;
  position = window.scrollY;
}

function animateScroll(time) {
  const maximum = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  target = Math.min(maximum, Math.max(0, target));
  const distance = target - position;
  if (Math.abs(distance) < 0.5) {
    window.scrollTo(0, target);
    animationFrame = null;
    return;
  }

  const elapsed = Math.min(time - lastFrameTime, 50);
  lastFrameTime = time;
  position += distance * (1 - Math.exp(-elapsed / 110));
  window.scrollTo(0, position);
  animationFrame = requestAnimationFrame(animateScroll);
}

window.addEventListener("wheel", (event) => {
  if (!event.cancelable) {
    stopScrolling();
    return;
  }
  if (event.ctrlKey || event.shiftKey || reducedMotion.matches || event.defaultPrevented || event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
    return;
  }

  for (let element = event.target; element instanceof Element && element !== document.body; element = element.parentElement) {
    const overflow = getComputedStyle(element).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && element.scrollHeight > element.clientHeight) {
      stopScrolling();
      return;
    }
  }

  event.preventDefault();
  const multiplier = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
  const maximum = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  if (animationFrame === null) {
    target = window.scrollY;
    position = window.scrollY;
  }
  target = Math.max(0, Math.min(maximum, target + event.deltaY * multiplier));
  if (animationFrame === null) {
    lastFrameTime = performance.now();
    animationFrame = requestAnimationFrame(animateScroll);
  }
}, { passive: false });

window.addEventListener("keydown", stopScrolling);
window.addEventListener("pointerdown", stopScrolling);
window.addEventListener("touchstart", stopScrolling, { passive: true });
reducedMotion.addEventListener("change", stopScrolling);
