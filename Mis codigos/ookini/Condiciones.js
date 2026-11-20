//El signo > que usaste en el if es un operador de comparación. En JavaScript existen seis y todos devuelven un booleano (true o false):

// > mayor que.
// < menor que.
// >= mayor o igual que.
// <= menor o igual que.
// === igual a.
// !== distinto de.

const cupoCata = 8;
const inscritos = 5;

if (cupoCata > inscritos) {
    console.log("Hay cupos, abrir reserva");
} else {
    console.log("Cata llena, ofrecer lista de espera");
}
