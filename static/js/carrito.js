// carrito.js — maneja el sidebar y los productos en el carrito

const carrito = {
  items: {}, // guardamos cada producto como { nombre, precio, qty, img }

  abrir() {
    document.getElementById("carrito-sidebar").classList.add("abierto");
    document.getElementById("overlay-carrito").classList.add("visible");
    this.render();
  },

  cerrar() {
    document.getElementById("carrito-sidebar").classList.remove("abierto");
    document.getElementById("overlay-carrito").classList.remove("visible");
  },

  agregar(id, nombre, precio, img) {
    if (this.items[id]) {
      this.items[id].qty++;
    } else {
      this.items[id] = { nombre, precio, qty: 1, img };
    }
    this.actualizarBadge();
    this.render();
    this.feedback(id);
  },

  quitar(id) {
    if (!this.items[id]) return;
    this.items[id].qty--;
    if (this.items[id].qty <= 0) delete this.items[id];
    this.actualizarBadge();
    this.render();
  },

  eliminar(id) {
    delete this.items[id];
    this.actualizarBadge();
    this.render();
  },

  total() {
    return Object.values(this.items).reduce((acc, item) => acc + item.precio * item.qty, 0);
  },

  count() {
    return Object.values(this.items).reduce((acc, item) => acc + item.qty, 0);
  },

  actualizarBadge() {
    const badge = document.querySelector(".carrito-badge");
    const n = this.count();
    if (!badge) return;
    badge.textContent = n;
    badge.style.display = n > 0 ? "flex" : "none";
  },

  // animación rápida en el botón "+" al agregar
  feedback(id) {
    const btn = document.querySelector(`[data-producto-id="${id}"] .btn-agregar`);
    if (!btn) return;
    btn.textContent = "✓";
    btn.style.background = "#22c55e";
    setTimeout(() => { btn.textContent = "+"; btn.style.background = ""; }, 800);
  },

  render() {
    const lista = document.getElementById("carrito-lista");
    const totalEl = document.getElementById("carrito-total");
    if (!lista) return;

    const ids = Object.keys(this.items);

    if (ids.length === 0) {
      lista.innerHTML = `
        <div class="carrito-vacio">
          <span style="font-size:48px">🛒</span>
          <p>Tu carrito está vacío</p>
          <small>Agrega productos desde la tienda</small>
        </div>`;
      if (totalEl) totalEl.textContent = "S/ 0.00";
      return;
    }

    lista.innerHTML = ids.map(id => {
      const it = this.items[id];
      return `
        <div class="carrito-item">
          <img src="${it.img}" alt="${it.nombre}" class="carrito-item-img">
          <div class="carrito-item-info">
            <p class="carrito-item-nombre">${it.nombre}</p>
            <p class="carrito-item-precio">S/ ${it.precio.toFixed(2)}</p>
            <div class="carrito-qty">
              <button onclick="carrito.quitar('${id}')">−</button>
              <span>${it.qty}</span>
              <button onclick="carrito.agregar('${id}','${it.nombre}',${it.precio},'${it.img}')">+</button>
            </div>
          </div>
          <button class="carrito-eliminar" onclick="carrito.eliminar('${id}')" title="Eliminar">✕</button>
        </div>`;
    }).join("");

    if (totalEl) totalEl.textContent = `S/ ${this.total().toFixed(2)}`;
  }
};

function initCarrito() {
  document.querySelector(".btn-carrito")?.addEventListener("click", () => carrito.abrir());
  document.getElementById("btn-cerrar-carrito")?.addEventListener("click", () => carrito.cerrar());
  document.getElementById("overlay-carrito")?.addEventListener("click", () => carrito.cerrar());

  // botón "Proceder al pago" abre el modal de pago
  document.querySelector(".btn-pagar")?.addEventListener("click", () => {
    if (carrito.count() === 0) return;
    carrito.cerrar();
    pago.abrir();
  });

  carrito.actualizarBadge();

  // bind a los productos que ya están en el HTML (sin API)
  document.querySelectorAll(".card").forEach(card => {
    const btn = card.querySelector(".btn-agregar");
    if (!btn) return;
    const nombre = card.querySelector(".card-info h3")?.textContent.trim();
    const precio = parseFloat(card.querySelector(".precio")?.textContent.replace("S/", "")) || 0;
    const img = card.querySelector("img")?.src || "";
    const id = nombre.toLowerCase().replace(/\s+/g, "-");
    card.dataset.productoId = id;
    btn.addEventListener("click", () => carrito.agregar(id, nombre, precio, img));
  });
}
