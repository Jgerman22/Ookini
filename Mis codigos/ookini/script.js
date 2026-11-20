//function calcularPrecio(precioUnitario, cantidad) {
   // const total = precioUnitario * cantidad;
  //  return total;
//}

//function puedeReservar(cantidad) {
   // return cantidad <= 2;
//}

function puedeReservar(tazasDisponibles) {
  return tazasDisponibles > 0;
}

const botonReservar = document.querySelector("#boton-reservar");
const contadorTazas = document.querySelector("#contador-tazas");

botonReservar.addEventListener("click", function() {
  const tazasActuales = Number(contadorTazas.textContent);

  if (puedeReservar(tazasActuales)) {
    contadorTazas.textContent = tazasActuales - 1;
  } else {
    botonReservar.textContent = "Sin cupos";
    botonReservar.disabled = true;
  }
});

fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?languege=en').then (r => r.jason()).then (d => console.long (d))
