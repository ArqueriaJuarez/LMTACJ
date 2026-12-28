let indiceSlide = 0;
let autoSlideTimer = null;

function abrirModal(src) {
  const modal = document.getElementById("modalImagen");
  const img = document.getElementById("imagenModal");
  const btn = document.getElementById("btnDescargar");
  if (!modal || !img || !btn) return;
  modal.style.display = "flex";
  img.src = src;
  btn.href = src;
}

function cerrarModal() {
  const modal = document.getElementById("modalImagen");
  if (modal) modal.style.display = "none";
}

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
    if (dot.tagName === "BUTTON") {
      dot.setAttribute("aria-selected", idx === indiceSlide ? "true" : "false");
    }
  });
}

function iniciarAutoSlide() {
  const slides = document.querySelectorAll(".carousel .slide");
  if (slides.length <= 1) return;

  detenerAutoSlide();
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

  // Modal galería (si existe en la página)
  const modal = document.querySelector(".modal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target.classList.contains("modal")) cerrarModal();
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
  carousel.addEventListener("mouseenter", detenerAutoSlide);
  carousel.addEventListener("mouseleave", iniciarAutoSlide);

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
