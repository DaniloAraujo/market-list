const STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function moveRadio(event) {
  const step = STEPS[event.key];
  if (!step) return;
  const options = [...event.currentTarget.querySelectorAll('[role="radio"]:not(:disabled)')];
  const index = options.indexOf(event.target);
  if (index < 0) return;
  event.preventDefault();
  const next = options[(index + step + options.length) % options.length];
  next.focus();
  next.click();
}
