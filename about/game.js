(() => {
  const pitch = document.querySelector('[data-soccer-game]');
  if (!pitch) return;

  const playerEl = pitch.querySelector('.pitch-player');
  const ballEl = pitch.querySelector('.pitch-game-ball');
  const controlsEl = document.querySelector('[data-game-controls]');
  const resetButton = document.querySelector('[data-game-reset]');

  const player = { x: 0, y: 0, r: 11, vx: 0, vy: 0 };
  const ball = { x: 0, y: 0, r: 8.5, vx: 0, vy: 0 };
  const keys = new Set();
  let lastTime = performance.now();
  let pointerTarget = null;
  let pointerActive = false;
  let goalPending = false;
  let userActive = false;
  let demoTarget = null;
  let nextDemoMove = 0;
  let nextDemoKick = 0;
  let width = 0;
  let height = 0;
  let gameInView = true;
  let loopRunning = false;
  let frameId = 0;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

  function measure() {
    const rect = pitch.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
  }

  function resetPositions() {
    measure();
    player.x = width * 0.28;
    player.y = height * 0.5;
    player.vx = 0;
    player.vy = 0;
    ball.x = width * 0.56;
    ball.y = height * 0.5;
    ball.vx = 0;
    ball.vy = 0;
    pointerTarget = null;
    demoTarget = null;
    nextDemoMove = 0;
    render();
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function kick() {
    const dx = ball.x - player.x;
    const dy = ball.y - player.y;
    const distance = Math.hypot(dx, dy);
    if (distance > player.r + ball.r + 18) return;

    const length = distance || 1;
    ball.vx = (dx / length) * 430;
    ball.vy = (dy / length) * 430;
  }

  function completeGoal() {
    if (goalPending) return;
    goalPending = true;
    pitch.classList.remove('goal-flash');
    void pitch.offsetWidth;
    pitch.classList.add('goal-flash');
    window.setTimeout(() => {
      goalPending = false;
      resetPositions();
    }, 320);
  }

  function activate() {
    if (userActive) return;
    userActive = true;
    controlsEl.classList.add('is-active');
    controlsEl.setAttribute('aria-hidden', 'false');
    updateLoopState();
  }

  function chooseDemoTarget(now) {
    const marginX = Math.max(42, width * 0.14);
    const marginY = Math.max(38, height * 0.16);
    demoTarget = {
      x: marginX + Math.random() * (width - marginX * 2),
      y: marginY + Math.random() * (height - marginY * 2)
    };
    nextDemoMove = now + 2.4 + Math.random() * 2.8;
  }

  function demoTouchBall(now) {
    if (now < nextDemoKick) return;
    const dx = ball.x - player.x;
    const dy = ball.y - player.y;
    if (Math.hypot(dx, dy) > player.r + ball.r + 10) return;

    // Aim every autonomous touch back into the playable middle so neither
    // object can spend the attract loop pushing against an edge.
    const targetX = width * (0.3 + Math.random() * 0.4);
    const targetY = height * (0.25 + Math.random() * 0.5);
    const shotX = targetX - ball.x;
    const shotY = targetY - ball.y;
    const shotLength = Math.hypot(shotX, shotY) || 1;
    const speed = 145 + Math.random() * 85;
    ball.vx = (shotX / shotLength) * speed;
    ball.vy = (shotY / shotLength) * speed;
    nextDemoKick = now + 1.1 + Math.random() * 1.4;
    demoTarget = null;
  }

  function updatePlayer(dt) {
    let dx = 0;
    let dy = 0;
    if (!userActive) {
      const now = performance.now() / 1000;
      if (!demoTarget || now >= nextDemoMove) chooseDemoTarget(now);
      const toTargetX = demoTarget.x - player.x;
      const toTargetY = demoTarget.y - player.y;
      const distance = Math.hypot(toTargetX, toTargetY);
      if (distance < 12) chooseDemoTarget(now);
      else {
        dx = toTargetX / distance;
        dy = toTargetY / distance;
      }
      demoTouchBall(now);
    } else {
      if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
      if (keys.has('arrowright') || keys.has('d')) dx += 1;
      if (keys.has('arrowup') || keys.has('w')) dy -= 1;
      if (keys.has('arrowdown') || keys.has('s')) dy += 1;
    }

    if (userActive && pointerTarget) {
      const tx = pointerTarget.x - player.x;
      const ty = pointerTarget.y - player.y;
      const distance = Math.hypot(tx, ty);
      if (distance > 3) {
        dx = tx / distance;
        dy = ty / distance;
      } else {
        pointerTarget = null;
      }
    }

    const length = Math.hypot(dx, dy);
    const directionX = length ? dx / length : 0;
    const directionY = length ? dy / length : 0;
    const moveSpeed = userActive ? 190 : 108;
    const targetVx = directionX * moveSpeed;
    const targetVy = directionY * moveSpeed;

    // Exponential easing is frame-rate independent. User input stays
    // responsive, while attract-mode turns take longer and read as wandering.
    const response = userActive ? 11 : 3.2;
    const blend = 1 - Math.exp(-response * dt);
    player.vx += (targetVx - player.vx) * blend;
    player.vy += (targetVy - player.vy) * blend;

    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.x = clamp(player.x, player.r + 18, width - player.r - 18);
    player.y = clamp(player.y, player.r + 18, height - player.r - 18);

    // Cancel only the velocity component that is pushing into an edge.
    if ((player.x <= player.r + 18 && player.vx < 0) ||
        (player.x >= width - player.r - 18 && player.vx > 0)) player.vx = 0;
    if ((player.y <= player.r + 18 && player.vy < 0) ||
        (player.y >= height - player.r - 18 && player.vy > 0)) player.vy = 0;
  }

  function updateBall(dt) {
    if (goalPending) return;

    const ballSpeed = Math.hypot(ball.vx, ball.vy);
    const nearEdge = ball.x < width * 0.12 || ball.x > width * 0.88 ||
      ball.y < height * 0.14 || ball.y > height * 0.86;
    if (!userActive && nearEdge && ballSpeed < 14) {
      const inwardX = width / 2 - ball.x;
      const inwardY = height / 2 - ball.y;
      const inwardLength = Math.hypot(inwardX, inwardY) || 1;
      ball.vx = (inwardX / inwardLength) * 52;
      ball.vy = (inwardY / inwardLength) * 52;
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    const drag = Math.pow(0.985, dt * 60);
    ball.vx *= drag;
    ball.vy *= drag;
    if (Math.abs(ball.vx) < 2) ball.vx = 0;
    if (Math.abs(ball.vy) < 2) ball.vy = 0;

    const goalHalfHeight = 42;
    const insideGoal = Math.abs(ball.y - height / 2) < goalHalfHeight;
    if (insideGoal && (ball.x < 14 || ball.x > width - 14)) {
      completeGoal();
      return;
    }

    const inset = ball.r + 18;
    if (ball.x < inset || ball.x > width - inset) {
      ball.x = clamp(ball.x, inset, width - inset);
      ball.vx *= -0.72;
    }
    if (ball.y < inset || ball.y > height - inset) {
      ball.y = clamp(ball.y, inset, height - inset);
      ball.vy *= -0.72;
    }

    const dx = ball.x - player.x;
    const dy = ball.y - player.y;
    const distance = Math.hypot(dx, dy);
    const overlap = player.r + ball.r - distance;
    if (overlap > 0) {
      const length = distance || 1;
      const nx = dx / length;
      const ny = dy / length;
      ball.x += nx * overlap;
      ball.y += ny * overlap;
      ball.vx += nx * 65;
      ball.vy += ny * 65;
    }
  }

  function render() {
    playerEl.style.transform = `translate(${player.x - player.r}px, ${player.y - player.r}px)`;
    ballEl.style.transform = `translate(${ball.x - ball.r}px, ${ball.y - ball.r}px)`;
  }

  function frame(time) {
    if (!loopRunning) return;
    const dt = Math.min((time - lastTime) / 1000, 0.035);
    lastTime = time;
    updatePlayer(dt);
    updateBall(dt);
    render();
    frameId = requestAnimationFrame(frame);
  }

  function shouldRun() {
    return gameInView && !document.hidden && (!motionPreference.matches || userActive);
  }

  function updateLoopState() {
    if (shouldRun() && !loopRunning) {
      loopRunning = true;
      lastTime = performance.now();
      frameId = requestAnimationFrame(frame);
    } else if (!shouldRun() && loopRunning) {
      loopRunning = false;
      cancelAnimationFrame(frameId);
    }
  }

  pitch.addEventListener('keydown', event => {
    activate();
    const key = event.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd', ' '].includes(key)) {
      event.preventDefault();
    }
    if (key === ' ') kick();
    else keys.add(key);
  });

  pitch.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
  pitch.addEventListener('blur', () => keys.clear());

  function setPointerTarget(event) {
    const rect = pitch.getBoundingClientRect();
    pointerTarget = {
      x: clamp(event.clientX - rect.left, player.r + 18, width - player.r - 18),
      y: clamp(event.clientY - rect.top, player.r + 18, height - player.r - 18)
    };
  }

  pitch.addEventListener('pointerdown', event => {
    activate();
    pitch.focus();
    pointerActive = true;
    pitch.setPointerCapture(event.pointerId);
    setPointerTarget(event);
  });
  pitch.addEventListener('pointermove', event => {
    if (pointerActive) setPointerTarget(event);
  });
  pitch.addEventListener('pointerup', event => {
    pointerActive = false;
    pitch.releasePointerCapture(event.pointerId);
    kick();
  });
  pitch.addEventListener('pointercancel', () => { pointerActive = false; });

  resetButton.addEventListener('click', () => resetPositions());
  // Mobile browsers resize while scrolling (address bar), so keep the play
  // in progress and rescale positions to the new pitch size.
  window.addEventListener('resize', () => {
    const oldW = width, oldH = height;
    measure();
    if (!oldW || !oldH) return resetPositions();
    for (const o of [player, ball]) {
      o.x = clamp(o.x * width / oldW, o.r + 18, width - o.r - 18);
      o.y = clamp(o.y * height / oldH, o.r + 18, height - o.r - 18);
    }
    pointerTarget = null;
    render();
  });
  document.addEventListener('visibilitychange', updateLoopState);
  motionPreference.addEventListener('change', updateLoopState);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      gameInView = entries[0]?.isIntersecting ?? true;
      updateLoopState();
    }, { threshold: 0.05 });
    observer.observe(pitch);
  }

  resetPositions();
  updateLoopState();
})();
