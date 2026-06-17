// pago.js — modal de pago con validación de dirección y envío de pedido

var pago = {
  metodoSeleccionado: null,

  abrir: function() {
    this.metodoSeleccionado = null;
    this.renderResumen();
    document.getElementById("modal-pago").classList.add("visible");
    document.getElementById("overlay-pago").classList.add("visible");
    document.querySelectorAll(".metodo-btn").forEach(function(b) { b.classList.remove("seleccionado"); });
    document.getElementById("panel-detalle-pago").innerHTML = "";
    document.getElementById("btn-confirmar-pago").disabled = true;
    // limpiar error dirección si existe
    var errDir = document.getElementById("error-direccion");
    if (errDir) errDir.textContent = "";
  },

  cerrar: function() {
    document.getElementById("modal-pago").classList.remove("visible");
    document.getElementById("overlay-pago").classList.remove("visible");
  },

  renderResumen: function() {
    var contenedor = document.getElementById("pago-resumen-items");
    var totalEl = document.getElementById("pago-total");
    if (!contenedor) return;

    var ids = Object.keys(carrito.items);
    contenedor.innerHTML = ids.map(function(id) {
      var it = carrito.items[id];
      return '<div class="pago-item">' +
        '<img src="' + it.img + '" alt="' + it.nombre + '">' +
        '<span class="pago-item-nombre">' + it.nombre + ' <em>×' + it.qty + '</em></span>' +
        '<span class="pago-item-precio">S/ ' + (it.precio * it.qty).toFixed(2) + '</span>' +
      '</div>';
    }).join("");

    if (totalEl) totalEl.textContent = "S/ " + carrito.total().toFixed(2);
  },

  seleccionarMetodo: function(metodo) {
    this.metodoSeleccionado = metodo;

    document.querySelectorAll(".metodo-btn").forEach(function(b) {
      b.classList.toggle("seleccionado", b.dataset.metodo === metodo);
    });

    var panel = document.getElementById("panel-detalle-pago");
    var total = carrito.total().toFixed(2);

    var paneles = {
      yape: '<div class="detalle-pago"><p><i class="fas fa-mobile-alt"></i> Transfiere al número:</p><p class="dato-pago">📱 <strong>987 654 321</strong></p><p class="dato-pago nombre-pago">A nombre de: <strong>July Quispe</strong></p><small>Luego de pagar, envía el comprobante por WhatsApp.</small></div>',
      plin: '<div class="detalle-pago"><p><i class="fas fa-mobile-alt"></i> Transfiere al número:</p><p class="dato-pago">📱 <strong>987 654 321</strong></p><p class="dato-pago nombre-pago">A nombre de: <strong>July Quispe</strong></p><small>Luego de pagar, envía el comprobante por WhatsApp.</small></div>',
      tarjeta: '<div class="detalle-pago"><p><i class="fas fa-credit-card"></i> Datos de tu tarjeta:</p><input type="text" placeholder="Número de tarjeta" maxlength="19" class="input-pago" id="num-tarjeta"><div class="input-row"><input type="text" placeholder="MM/AA" maxlength="5" class="input-pago"><input type="text" placeholder="CVV" maxlength="3" class="input-pago"></div><input type="text" placeholder="Nombre en la tarjeta" class="input-pago"></div>',
      efectivo: '<div class="detalle-pago"><p><i class="fas fa-money-bill-wave"></i> Pago contra entrega</p><p class="dato-pago">Te cobraremos cuando llegue tu pedido 🏠</p><small>Ten el monto exacto si puedes: S/ ' + total + '</small></div>',
    };

    panel.innerHTML = paneles[metodo] || "";

    if (metodo === "tarjeta") {
      var numTarjeta = document.getElementById("num-tarjeta");
      if (numTarjeta) {
        numTarjeta.addEventListener("input", function(e) {
          e.target.value = e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim();
        });
      }
    }

    document.getElementById("btn-confirmar-pago").disabled = false;
  },

  confirmar: function() {
    if (!this.metodoSeleccionado) return;

    // validar dirección
    var inputDir = document.getElementById("input-direccion");
    var direccion = inputDir ? inputDir.value.trim().toLowerCase() : "";
    var errDir = document.getElementById("error-direccion");

    var zonas = ["san juan de lurigancho", "sjl", "22 de las flores"];
    var valida = zonas.some(function(z) { return direccion.includes(z); });

    if (!valida) {
      if (errDir) errDir.textContent = "⚠️ Solo hacemos delivery en San Juan de Lurigancho (SJL - 22 de las Flores).";
      return;
    }
    if (errDir) errDir.textContent = "";

    // armar el pedido
    var items = Object.keys(carrito.items).map(function(id) {
      var it = carrito.items[id];
      return { nombre: it.nombre, cantidad: it.qty, precio: it.precio };
    });

    var pedido = {
      items: items,
      total: carrito.total(),
      metodo: this.metodoSeleccionado,
      direccion: inputDir ? inputDir.value.trim() : "",
    };

    // enviar pedido a la API
    fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pedido),
    }).catch(function() {}); // si falla, igual confirmamos

    var nombres = { yape: "Yape", plin: "Plin", tarjeta: "tarjeta", efectivo: "efectivo" };

    carrito.items = {};
    carrito.actualizarBadge();
    this.cerrar();

    var toast = document.getElementById("toast-confirmacion");
    if (toast) {
      toast.querySelector(".toast-texto").textContent = "¡Pedido confirmado! Pago con " + nombres[this.metodoSeleccionado] + " 🎉";
      toast.classList.add("visible");
      setTimeout(function() { toast.classList.remove("visible"); }, 4000);
    }
  }
};

function initPago() {
  document.getElementById("overlay-pago") && document.getElementById("overlay-pago").addEventListener("click", function() { pago.cerrar(); });
  document.getElementById("btn-cerrar-pago") && document.getElementById("btn-cerrar-pago").addEventListener("click", function() { pago.cerrar(); });
  document.getElementById("btn-confirmar-pago") && document.getElementById("btn-confirmar-pago").addEventListener("click", function() { pago.confirmar(); });

  document.querySelectorAll(".metodo-btn").forEach(function(btn) {
    btn.addEventListener("click", function() { pago.seleccionarMetodo(btn.dataset.metodo); });
  });
}
