document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const themeToggle = document.querySelector("[data-theme-toggle]");

if (themeToggle) {
  const savedTheme = localStorage.getItem("theme");
  const initialTheme = savedTheme === "dark" ? "dark" : "light";

  document.body.dataset.theme = initialTheme;
  themeToggle.setAttribute("aria-pressed", String(initialTheme === "dark"));
  themeToggle.textContent = initialTheme === "dark" ? "Light theme" : "Dark theme";

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
    document.body.dataset.theme = nextTheme;
    localStorage.setItem("theme", nextTheme);
    themeToggle.setAttribute("aria-pressed", String(nextTheme === "dark"));
    themeToggle.textContent = nextTheme === "dark" ? "Light theme" : "Dark theme";
  });
}

const animationToggle = document.querySelector("[data-animation-toggle]");

if (animationToggle) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion) {
    document.body.classList.add("animations-paused");
  }

  const updateAnimationToggle = (isPaused) => {
    animationToggle.setAttribute("aria-pressed", String(!isPaused));
  };

  updateAnimationToggle(document.body.classList.contains("animations-paused"));

  animationToggle.addEventListener("click", () => {
    const isPaused = document.body.classList.toggle("animations-paused");
    updateAnimationToggle(isPaused);
  });
}

const ballTrigger = document.querySelector("[data-ball-trigger]");

if (ballTrigger) {
  let dropBalls;

  ballTrigger.addEventListener("click", () => {
    if (!window.Matter) {
      return;
    }

    if (dropBalls) {
      dropBalls();
      return;
    }

    const {
      Bodies,
      Body,
      Composite,
      Engine,
      Runner,
    } = window.Matter;
    const ballCount = 10;
    const ballColors = ["#e76f51", "#e9c46a", "#2a9d8f", "#457b9d", "#f4a261"];
    const engine = Engine.create();
    const runner = Runner.create();
    const layer = document.createElement("div");
    const status = document.createElement("span");
    const balls = [];
    let boundaries = [];

    engine.gravity.y = 1.1;
    layer.className = "bouncy-ball-layer";
    layer.setAttribute("aria-hidden", "true");
    status.className = "visually-hidden";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    document.body.append(layer, status);

    const updateBoundaries = () => {
      Composite.remove(engine.world, boundaries);
      boundaries = [
        Bodies.rectangle(innerWidth / 2, innerHeight + 40, innerWidth + 200, 80, { isStatic: true }),
        Bodies.rectangle(-40, innerHeight / 2, 80, innerHeight * 2, { isStatic: true }),
        Bodies.rectangle(innerWidth + 40, innerHeight / 2, 80, innerHeight * 2, { isStatic: true }),
      ];
      Composite.add(engine.world, boundaries);
    };

    const syncBallPositions = () => {
      for (const ball of balls) {
        const { x, y } = ball.body.position;
        ball.element.style.transform = `translate3d(${x - ball.radius}px, ${y - ball.radius}px, 0) rotate(${ball.body.angle}rad)`;
      }
      requestAnimationFrame(syncBallPositions);
    };

    const updateBallFromPointer = (ball, event) => {
      const drag = ball.drag;
      const now = performance.now();
      const elapsed = Math.max(1, now - drag.time);
      const deltaX = event.clientX - drag.x;
      const deltaY = event.clientY - drag.y;

      if (Math.abs(deltaX) > 0.5 || Math.abs(deltaY) > 0.5) {
        drag.velocityX = (deltaX / elapsed) * 16;
        drag.velocityY = (deltaY / elapsed) * 16;
        drag.x = event.clientX;
        drag.y = event.clientY;
        drag.time = now;
      }

      Body.setPosition(ball.body, { x: event.clientX, y: event.clientY });
    };

    const endDrag = (ball, event, throwBall) => {
      const drag = ball.drag;

      if (!drag || drag.pointerId !== event.pointerId) {
        return;
      }

      if (throwBall) {
        updateBallFromPointer(ball, event);
      }
      ball.drag = null;
      Body.setStatic(ball.body, false);

      if (throwBall) {
        Body.setVelocity(ball.body, {
          x: Math.max(-28, Math.min(28, drag.velocityX)),
          y: Math.max(-28, Math.min(28, drag.velocityY)),
        });
      }

      if (ball.element.hasPointerCapture(event.pointerId)) {
        ball.element.releasePointerCapture(event.pointerId);
      }
      ball.element.classList.remove("is-dragging");
    };

    for (let index = 0; index < ballCount; index += 1) {
      const radius = 24 + (index % 3) * 3;
      const element = document.createElement("div");
      const body = Bodies.circle(0, -1000, radius, {
        restitution: 0.82,
        friction: 0.025,
        frictionAir: 0.008,
        density: 0.002,
      });
      const ball = { body, element, radius, drag: null };

      element.className = "bouncy-ball";
      element.style.setProperty("--ball-color", ballColors[index % ballColors.length]);
      element.style.width = `${radius * 2}px`;
      element.style.height = `${radius * 2}px`;
      element.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        ball.drag = {
          pointerId: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          time: performance.now(),
          velocityX: 0,
          velocityY: 0,
        };
        Body.setStatic(body, true);
        Body.setPosition(body, { x: event.clientX, y: event.clientY });
        element.setPointerCapture(event.pointerId);
        element.classList.add("is-dragging");
      });
      element.addEventListener("pointermove", (event) => {
        if (ball.drag?.pointerId === event.pointerId) {
          updateBallFromPointer(ball, event);
        }
      });
      element.addEventListener("pointerup", (event) => endDrag(ball, event, true));
      element.addEventListener("pointercancel", (event) => endDrag(ball, event, false));
      layer.append(element);
      balls.push(ball);
    }

    updateBoundaries();
    Composite.add(engine.world, balls.map((ball) => ball.body));
    Runner.run(runner, engine);
    syncBallPositions();
    window.addEventListener("resize", updateBoundaries);

    dropBalls = () => {
      for (const [index, ball] of balls.entries()) {
        if (ball.drag) {
          const pointerId = ball.drag.pointerId;
          ball.drag = null;
          Body.setStatic(ball.body, false);
          ball.element.classList.remove("is-dragging");
          if (ball.element.hasPointerCapture(pointerId)) {
            ball.element.releasePointerCapture(pointerId);
          }
        }

        const spread = innerWidth / (ballCount + 1);
        const x = Math.max(ball.radius, Math.min(innerWidth - ball.radius, spread * (index + 1)));
        Body.setPosition(ball.body, { x, y: -ball.radius - index * 64 });
        Body.setVelocity(ball.body, { x: (index % 3 - 1) * 1.5, y: 0 });
      }

      status.textContent = "Ten bouncy balls released. Drag and release a ball to throw it.";
    };

    dropBalls();
  });
}

document.querySelectorAll(".read-more-button").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const isExpanded = button.getAttribute("aria-expanded") === "true";

    panel.classList.toggle("is-expanded", !isExpanded);
    button.setAttribute("aria-expanded", String(!isExpanded));
    button.textContent = isExpanded ? "Read More" : "Read Less";
  });
});
