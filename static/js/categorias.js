// categorias.js — click en una categoría hace scroll a los productos

function initCategorias() {
  document.querySelectorAll(".categoria-card").forEach(card => {
    card.style.cursor = "pointer";
    card.addEventListener("click", () => {
      document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}
