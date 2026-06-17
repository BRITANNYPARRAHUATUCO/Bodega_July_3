// nav.js — resalta el link activo según la sección visible + smooth scroll

function initNav() {
  const secciones = ["hero", "ofertas", "categorias", "productos"];
  const links = document.querySelectorAll("nav ul li a:not(.btn-login)");

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(l => l.classList.toggle("active", l.dataset.seccion === entry.target.id));
    });
  }, { threshold: 0.4 });

  secciones.forEach(id => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  links.forEach(link => {
    if (!link.dataset.seccion) return;
    link.addEventListener("click", e => {
      e.preventDefault();
      document.getElementById(link.dataset.seccion)?.scrollIntoView({ behavior: "smooth" });
    });
  });
}
