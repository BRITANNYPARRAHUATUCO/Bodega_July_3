// favoritos.js — toggle de corazón en las tarjetas de producto

function initFavoritos() {
  // usamos delegación para que funcione también con productos cargados por API
  document.addEventListener("click", e => {
    const btn = e.target.closest(".btn-favorito");
    if (!btn) return;
    const activo = btn.classList.toggle("activo");
    const icono = btn.querySelector("i");
    if (icono) icono.style.color = activo ? "#ef4444" : "";
    btn.title = activo ? "Quitar de favoritos" : "Agregar a favoritos";
  });
}
