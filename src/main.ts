const root = document.querySelector("main");

if (root) {
  const now = new Date().toISOString();
  const p = document.createElement("p");
  p.textContent = `Client booted at ${now}`;
  root.appendChild(p);
}
