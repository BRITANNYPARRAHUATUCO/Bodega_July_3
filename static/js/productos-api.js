// productos-api.js — trae los productos desde la API y los muestra

(function () {
  var contenedor = document.querySelector("#productos .productos-container");
  if (!contenedor) return;

  fetch("/api/productos")
    .then(function(r) { return r.json(); })
    .then(function(productos) {
      if (!productos.length) return;

      contenedor.innerHTML = productos.map(function(p) {
        var agotado = p.stock === 0;
        return '<div class="card' + (agotado ? ' card-agotado' : '') + '" data-categoria="' + p.categoria + '">' +
          '<button class="btn-favorito" title="Agregar a favoritos"><i class="fas fa-heart"></i></button>' +
          (agotado ? '<span class="badge-agotado">Agotado</span>' : '') +
          '<img src="/static/img/' + p.imagen + '" alt="' + p.nombre + '" onerror="this.src=\'/static/img/Loader.png\'">' +
          '<div class="card-info">' +
            '<h3>' + p.nombre + '</h3>' +
            '<div class="card-footer">' +
              '<span class="precio">S/ ' + parseFloat(p.precio).toFixed(2) + '</span>' +
              '<button class="btn-agregar" aria-label="Agregar al carrito"' +
                ' data-nombre="' + p.nombre + '" data-precio="' + p.precio + '"' +
                ' data-img="/static/img/' + p.imagen + '"' +
                (agotado ? ' disabled' : '') + '>+</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join("");

      // conectar botones al carrito
      contenedor.querySelectorAll(".btn-agregar:not([disabled])").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var id = btn.dataset.nombre.toLowerCase().replace(/\s+/g, "-");
          carrito.agregar(id, btn.dataset.nombre, parseFloat(btn.dataset.precio), btn.dataset.img);
        });
      });

      // re-inicializar favoritos para los nuevos botones
      if (typeof initFavoritos === "function") initFavoritos();
    })
    .catch(function() {}); // si falla la API, se queda con las cards del HTML
})();
