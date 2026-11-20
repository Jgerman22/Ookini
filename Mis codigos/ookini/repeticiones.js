console.log("V60");
console.log("Kioto drip");
console.log("Siphon");
console.log("Prensa francesa");

// lista de metodos, se llama arrays
const metodos = ["V60","Kioto drip","Siphon","Prensa francesa"];

// instruccion que recorre la lista y que hace algo con cada elemento

for (metodo of metodos) {
    console.log(metodo);
}

console.log("Fin del programa");   

const reservasDelDia = [2, 1, 2, 1, 2];
let totalTazas = 0;

//for (const cantidad of reservasDelDia) {
//   totalTazas = totalTazas + cantidad;
//}
// ejemplo de un for que corre pero no hace lo que queremos

for (const cantidad of reservasDelDia) {
    totalTazas = cantidad;
}

console.log(totalTazas)
