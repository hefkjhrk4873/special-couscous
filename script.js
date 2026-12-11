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

const textToggle = document.querySelector("[data-text-toggle]");

if (textToggle) {
  const textEnlarged = localStorage.getItem("textSize") === "large";

  document.documentElement.classList.toggle("text-enlarged", textEnlarged);
  textToggle.setAttribute("aria-pressed", String(textEnlarged));
  textToggle.textContent = textEnlarged ? "Reduce text" : "Enlarge text";

  textToggle.addEventListener("click", () => {
    const nextTextEnlarged = document.documentElement.classList.toggle("text-enlarged");
    localStorage.setItem("textSize", nextTextEnlarged ? "large" : "normal");
    textToggle.setAttribute("aria-pressed", String(nextTextEnlarged));
    textToggle.textContent = nextTextEnlarged ? "Reduce text" : "Enlarge text";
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

document.querySelectorAll(".read-more-button").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const isExpanded = button.getAttribute("aria-expanded") === "true";

    panel.classList.toggle("is-expanded", !isExpanded);
    button.setAttribute("aria-expanded", String(!isExpanded));
    button.textContent = isExpanded ? "Read More" : "Read Less";
  });
});
