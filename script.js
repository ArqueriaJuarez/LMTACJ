let indiceSlide = 0;
let autoSlideTimer = null;
let ratonEncima = false;

function moverSlide(direccion) {
  const slides = document.querySelectorAll(".carousel .slide");
  if (slides.length <= 1) return;

  indiceSlide += direccion;
  if (indiceSlide < 0) indiceSlide = slides.length - 1;
  if (indiceSlide >= slides.length) indiceSlide = 0;

  actualizarCarrusel();
}

function actualizarCarrusel() {
  const track = document.querySelector(".carousel-track");
  if (!track) return;

  const dots = document.querySelectorAll(".carousel-indicators button, .carousel-indicators span");
  track.style.transform = `translateX(-${indiceSlide * 100}%)`;

  dots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === indiceSlide);
    if (idx === indiceSlide) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });

  // Solo la noticia visible se puede alcanzar con el teclado
  document.querySelectorAll(".carousel .slide").forEach((slide, idx) => {
    slide.tabIndex = idx === indiceSlide ? 0 : -1;
    slide.setAttribute("aria-hidden", idx === indiceSlide ? "false" : "true");
  });
}

function iniciarAutoSlide() {
  const slides = document.querySelectorAll(".carousel .slide");
  if (slides.length <= 1) return;

  detenerAutoSlide();
  // No avanzar mientras el ratón está encima o se navega con el teclado
  if (ratonEncima || document.querySelector(".carousel :focus-visible, .carousel:focus-visible")) return;
  autoSlideTimer = setInterval(() => {
    moverSlide(1);
  }, 6000);
}

function detenerAutoSlide() {
  if (autoSlideTimer) {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Menú móvil
  const menuBtn = document.getElementById("menu-btn");
  const navLinks = document.querySelector(".nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const abierto = navLinks.classList.toggle("activo");
      menuBtn.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
  }

  // Carrusel de noticias
  const carousel = document.querySelector(".carousel");
  const track = document.querySelector(".carousel-track");
  const slides = document.querySelectorAll(".carousel .slide");
  const indicatorsContainer = document.querySelector(".carousel-indicators");

  if (!carousel || !track || slides.length === 0) return;

  if (indicatorsContainer) {
    indicatorsContainer.innerHTML = "";
    slides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Ir a noticia ${index + 1}`);
      if (index === 0) dot.classList.add("active");
      dot.addEventListener("click", () => {
        indiceSlide = index;
        actualizarCarrusel();
        iniciarAutoSlide();
      });
      indicatorsContainer.appendChild(dot);
    });
  }

  actualizarCarrusel();
  iniciarAutoSlide();

  // Pausar al pasar el cursor
  carousel.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    ratonEncima = true;
    detenerAutoSlide();
  });
  carousel.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    ratonEncima = false;
    iniciarAutoSlide();
  });

  // Pausar al navegar con teclado y reanudar al salir del carrusel
  carousel.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) detenerAutoSlide();
  });
  carousel.addEventListener("focusout", (e) => {
    if (!carousel.contains(e.relatedTarget)) setTimeout(iniciarAutoSlide, 0);
  });

  // Flechas del teclado cuando el carrusel está seleccionado
  carousel.tabIndex = 0;
  carousel.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const enNoticia = e.target.classList.contains("slide");
    moverSlide(e.key === "ArrowRight" ? 1 : -1);
    if (enNoticia) slides[indiceSlide].focus({ preventScroll: true });
    detenerAutoSlide();
  });

  // Reiniciar el tiempo después de usar las flechas en pantalla
  carousel.querySelectorAll(".carousel-btn").forEach((boton) => {
    boton.addEventListener("click", iniciarAutoSlide);
  });

  // Soporte swipe táctil en celular
  let startX = 0;
  carousel.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
    detenerAutoSlide();
  }, { passive: true });

  carousel.addEventListener("touchend", (e) => {
    const distancia = startX - e.changedTouches[0].clientX;
    if (distancia > 45) {
      moverSlide(1);
    } else if (distancia < -45) {
      moverSlide(-1);
    }
    iniciarAutoSlide();
  }, { passive: true });
});
