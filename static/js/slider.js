// slider.js — hero slider con autoplay cada 4 segundos

const diapositivas = [
  {
    tag: "Todo lo que necesitas",
    titulo: "Todo para tu hogar,<br><span>en un solo lugar</span>",
    desc: "Compra rápido, fácil y sin salir de casa.",
    btn: "Comprar ahora",
    fondo: "linear-gradient(135deg, #f5f0ff 0%, #ede0ff 100%)"
  },
  {
    tag: "Ofertas de temporada",
    titulo: "Las mejores marcas,<br><span>al mejor precio</span>",
    desc: "Alicorp, Gloria, Bimbo y más con descuentos especiales.",
    btn: "Ver ofertas",
    fondo: "linear-gradient(135deg, #e8f4ff 0%, #d4eaff 100%)"
  },
  {
    tag: "Delivery rápido",
    titulo: "Recibe tu pedido<br><span>en menos de 1 hora</span>",
    desc: "Cobertura en todo el distrito, sin costo adicional.",
    btn: "Pedir ahora",
    fondo: "linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)"
  }
];

let diapositivaActual = 0;
let timer;

function initSlider() {
  const hero = document.getElementById("hero");
  const contenido = hero?.querySelector(".hero-contenido");
  const dots = hero?.querySelectorAll(".dot");
  if (!hero || !contenido) return;

  contenido.style.transition = "opacity 0.25s ease";
  hero.style.transition = "background 0.5s ease";

  function irA(idx) {
    diapositivaActual = (idx + diapositivas.length) % diapositivas.length;
    const d = diapositivas[diapositivaActual];

    contenido.style.opacity = "0";
    setTimeout(() => {
      contenido.querySelector(".hero-tag").textContent = d.tag;
      contenido.querySelector("h1").innerHTML = d.titulo;
      contenido.querySelector("p").textContent = d.desc;
      contenido.querySelector(".btn-principal").textContent = d.btn + " ›";
      hero.style.background = d.fondo;
      contenido.style.opacity = "1";
    }, 250);

    dots?.forEach((dot, i) => dot.classList.toggle("active", i === diapositivaActual));
  }

  function reiniciarTimer() {
    clearInterval(timer);
    timer = setInterval(() => irA(diapositivaActual + 1), 4000);
  }

  hero.querySelector(".slider-arrow.prev")?.addEventListener("click", () => { irA(diapositivaActual - 1); reiniciarTimer(); });
  hero.querySelector(".slider-arrow.next")?.addEventListener("click", () => { irA(diapositivaActual + 1); reiniciarTimer(); });
  dots?.forEach((dot, i) => dot.addEventListener("click", () => { irA(i); reiniciarTimer(); }));

  reiniciarTimer();
}
