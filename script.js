document.getElementById("year").textContent = new Date().getFullYear();

const copyBtn = document.getElementById("copy-email");
const emailEl = document.getElementById("email");
copyBtn.addEventListener("click", async () => {
  const email = emailEl.textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(emailEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  const original = copyBtn.textContent;
  copyBtn.textContent = "Copied!";
  setTimeout(() => { copyBtn.textContent = original; }, 2000);
});

const navLinks = [...document.querySelectorAll("nav a")];
const sections = navLinks
  .map(link => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          const isActive = link.getAttribute("href") === `#${entry.target.id}`;
          isActive
            ? link.setAttribute("aria-current", "true")
            : link.removeAttribute("aria-current");
        });
      }
    });
  }, { rootMargin: "-20% 0px -60% 0px" });
  sections.forEach(section => observer.observe(section));
}