(() => {
  const figure = document.querySelector('.scaling');
  const button = figure.querySelector('button');
  const pattern = figure.querySelector('#weights');
  const steps = [...figure.querySelectorAll('.step')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let level = motion.matches ? 2 : 0;
  let tick = motion.matches ? steps.length - 1 : 0;
  let playing = !motion.matches;
  let visible = true;
  let timer;

  function draw() {
    const side = 3 + 2 * level;
    const stepCount = 2 + 2 * level;
    const current = Math.min(tick, stepCount - 1);
    figure.dataset.level = level;
    pattern.setAttribute('width', 70 / side);
    pattern.setAttribute('height', 70 / side);
    steps.forEach((step, index) => {
      step.toggleAttribute('data-current', index === current);
      step.toggleAttribute('data-complete', index < current);
    });
  }

  function updatePlayback() {
    clearInterval(timer);
    const active = playing && visible && !document.hidden;
    figure.toggleAttribute('data-paused', !active);
    button.textContent = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', button.textContent + ' scaling animation');
    if (active) {
      timer = setInterval(() => {
        tick = (tick + 1) % 8;
        if (tick === 0) level = (level + 1) % 3;
        draw();
      }, 260);
    }
  }

  draw();
  button.hidden = false;
  button.addEventListener('click', () => { playing = !playing; updatePlayback(); });
  motion.addEventListener('change', () => {
    playing = !motion.matches;
    level = playing ? 0 : 2;
    tick = playing ? 0 : steps.length - 1;
    draw();
    updatePlayback();
  });
  document.addEventListener('visibilitychange', updatePlayback);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; updatePlayback(); }).observe(figure);
  updatePlayback();
})();
