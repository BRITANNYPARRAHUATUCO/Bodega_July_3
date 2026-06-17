// buscador.js — filtra productos en tiempo real mientras escribes

function initBuscador() {
  var input = document.querySelector(".buscador input");
  if (!input) return;

  // filtra en tiempo real al escribir
  input.addEventListener("input", function() {
    var busqueda = input.value.trim().toLowerCase();

    if (!busqueda) {
      // sin texto, mostrar todo normal
      document.querySelectorAll("#productos .card").forEach(function(card) {
        card.style.opacity = "1";
        card.style.transform = "";
      });
      mostrarMensajeBusqueda("");
      return;
    }

    var encontro = false;
    document.querySelectorAll("#productos .card").forEach(function(card) {
      var nombre = card.querySelector(".card-info h3") ? card.querySelector(".card-info h3").textContent.toLowerCase() : "";
      var coincide = nombre.includes(busqueda);
      card.style.opacity = coincide ? "1" : "0.3";
      card.style.transform = coincide ? "scale(1.02)" : "";
      if (coincide) encontro = true;
    });

    if (!encontro) {
      mostrarMensajeBusqueda('No encontramos "' + input.value.trim() + '"');
    } else {
      mostrarMensajeBusqueda("");
      document.getElementById("productos") && document.getElementById("productos").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

function mostrarMensajeBusqueda(texto) {
  var msg = document.getElementById("busqueda-msg");
  if (!msg) {
    msg = document.createElement("p");
    msg.id = "busqueda-msg";
    msg.style.cssText = "text-align:center;color:#6b5e82;font-size:14px;margin-top:12px;";
    var cont = document.querySelector(".productos-container");
    if (cont) cont.after(msg);
  }
  msg.textContent = texto;
}

document.addEventListener("DOMContentLoaded", initBuscador);
