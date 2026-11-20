//function calcularPrecio(precioUnitario, cantidad) {
    //const total = precioUnitario * cantidad;
    //return total;
//}

    //console.log(calcularPrecio(5, 2));
    //console.log(calcularPrecio(3, 4));
    //console.log(calcularPrecio(7, 1));

   // una funcion que decide
   
   function puedeReservar(cantidad) {
    if (cantidad <= 2) {
        return true;
    } else {
        return false;
    }
}
if (puedeReservar(2)) {
    console.log("Reserva  confirmada");
} else {
    console.log("Lo siento, maximo 2 tazas por semana");
}

//Con lo que viste en este módulo ya tienes el vocabulario base de la programación:

//Variable: cómo la máquina recuerda.
//Tipo: qué clase de cosa recuerda.
//Condición: cómo decide.
//Repetición: cómo hace lo mismo muchas veces.
//Función: cómo le pones nombre a una idea para reutilizarla.
