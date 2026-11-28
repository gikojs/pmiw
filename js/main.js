// Reproductor de la novela: carga el juego recien al apretar el boton
// y lo achica para que entre en pantallas chicas.
document.addEventListener("DOMContentLoaded", function () {
  var marco = document.getElementById("marco");
  var boton = document.getElementById("btnJugar");
  if (!marco || !boton) return;

  var iframe = null;
  var ANCHO = 800; // ancho del canvas del juego

  function escalar() {
    if (iframe) {
      iframe.style.transform = "scale(" + marco.clientWidth / ANCHO + ")";
    }
  }

  boton.addEventListener("click", function () {
    iframe = document.createElement("iframe");
    iframe.src = marco.dataset.src;
    iframe.title = "Sobreviviendo al UPD - novela visual";
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("allow", "autoplay");
    marco.appendChild(iframe);
    escalar();
    boton.remove();
  });

  window.addEventListener("resize", escalar);
});
