(() => {
  const figure = document.querySelector('.scaling');
  const button = figure.querySelector('button');
  const pattern = figure.querySelector('#weights');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let level = 0;
  let playing = !motion.matches;
  let visible = true;
  let timer;
  function draw() {
    figure.dataset.level = level;
    const spacing = [15, 11, 8][level];
    pattern.setAttribute('width', spacing);
    pattern.setAttribute('height', spacing);
    figure.toggleAttribute('data-paused', !playing || !visible);
    button.textContent = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', button.textContent + ' scaling animation');
  }
  function update() {
    clearInterval(timer);
    draw();
    if (playing && visible && !document.hidden) {
      timer = setInterval(() => { level = (level + 1) % 3; draw(); }, 1900);
    }
  }
  button.hidden = false;
  button.addEventListener('click', () => { playing = !playing; update(); });
  motion.addEventListener('change', () => { playing = !motion.matches; level = playing ? 0 : 2; update(); });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(figure);
  if (!playing) level = 2;
  update();
})();
