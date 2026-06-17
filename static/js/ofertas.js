// ofertas.js — bind de botones en la sección de ofertas

function initOfertas() {
  document.querySelectorAll(".btn-agregar-oferta").forEach(btn => {
    btn.addEventListener("click", () => {
      const nombre = btn.dataset.nombre;
      const precio = parseFloat(btn.dataset.precio);
      const img    = btn.dataset.img;
      const id     = nombre.toLowerCase().replace(/\s+/g, "-");
      carrito.agregar(id, nombre, precio, img);

      // feedback visual en el botón
      btn.textContent = "¡Agregado! ✓";
      btn.style.background = "#22c55e";
      setTimeout(() => {
        btn.textContent = "Agregar al carrito";
        btn.style.background = "";
      }, 1200);
    });
  });
}
