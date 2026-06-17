// main.js — arranca todo cuando el DOM está listo

document.addEventListener("DOMContentLoaded", () => {
  initSlider();
  initMarcas();
  initOfertas();
  initCarrito();
  initPago();
  initBuscador();
  initNav();
  initFavoritos();
  initCategorias();
  initFiltros();
  initCuenta();
});

// dropdown de cuenta de usuario en el nav
function initCuenta() {
  const contenedor = document.querySelector(".cuenta-contenedor");
  if (!contenedor) return;

  const btn      = contenedor.querySelector(".btn-cuenta");
  const dropdown = contenedor.querySelector(".cuenta-dropdown");

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdown.classList.toggle("abierto");
  });

  // cerrar al hacer click fuera
  document.addEventListener("click", () => {
    dropdown.classList.remove("abierto");
  });
}
