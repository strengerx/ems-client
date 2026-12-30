const system = matchMedia("(prefers-color-scheme: dark)");
export function applyTheme(mode = localStorage.getItem("ems-theme")) {
    const dark = mode ? mode === "dark" : system.matches;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
}
system.addEventListener("change", () => applyTheme());
window.addEventListener("storage", () => applyTheme());
export function toggleTheme() {
    const mode = document.documentElement.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem("ems-theme", mode);
    applyTheme(mode);
}
