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

document.querySelectorAll(".read-more-button").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const isExpanded = button.getAttribute("aria-expanded") === "true";

    panel.classList.toggle("is-expanded", !isExpanded);
    button.setAttribute("aria-expanded", String(!isExpanded));
    button.textContent = isExpanded ? "Read More" : "Read Less";
  });
});
