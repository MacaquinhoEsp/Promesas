// Librería de acceso a datos

// Acceso a las funciones de lectura/escritura de ficheros en NodeJS en forma de promesas
// Las funciones a utilizar son:
// fs.readFile(RUTA_FICHERO) - Para leer el contenido de un fichero. Devuelve una promesa.
// fs.writeFile(RUTA_FICHERO, DATOS_EN_FORMATO_TEXTO) - Para escribir el contenido de un fichero. Devuelve una promesa.
import { promises as fs } from 'fs';

// Ruta del fichero de almacenamiento de datos
let ficheroDatos = "./datos.json";

// Para actualizar el fichero de datos en los tests
function cambiarFicheroDatos(nombre) {
    ficheroDatos = nombre;
}

// Debe devolver una promesa que cuando se resuelva devuelva el array de gastos del usuario
function obtenerGastosUsuario(usuario) {
    return fs.readFile(ficheroDatos, 'utf8')
        .then(datosJson => {
            const datos = JSON.parse(datosJson);
            return datos[usuario] || [];
        })
        .catch(error => {
            // Si el fichero no existe, devolver array vacío
            if (error.code === 'ENOENT') {
                return [];
            }
            throw error;
        });
}

// Debe devolver una promesa. Cuando se resuelva se debe haber añadido un nuevo gasto al usuario
// y actualizado el fichero de datos
function anyadirGastoUsuario(usuario, gasto) {
    return fs.readFile(ficheroDatos, 'utf8')
        .then(datosJson => {
            const datos = JSON.parse(datosJson);
            
            // Si el usuario no existe, crear un array vacío para él
            if (!datos[usuario]) {
                datos[usuario] = [];
            }
            
            // Añadir el nuevo gasto al array del usuario
            datos[usuario].push(gasto);
            
            // Escribir los datos actualizados al fichero
            return fs.writeFile(ficheroDatos, JSON.stringify(datos, null, 2));
        })
        .catch(error => {
            // Si el fichero no existe, crear la estructura de datos desde cero
            if (error.code === 'ENOENT') {
                const datos = {};
                datos[usuario] = [gasto];
                return fs.writeFile(ficheroDatos, JSON.stringify(datos, null, 2));
            }
            throw error;
        });
}

// Debe devolver una promesa. Cuando se resuelva se debe haber modificado el gasto del usuario
// y actualizado el fichero de datos
function actualizarGastoUsuario(usuario, gastoId, nuevosDatos) {
    return fs.readFile(ficheroDatos, 'utf8')
        .then(datosJson => {
            const datos = JSON.parse(datosJson);
            
            // Verificar que el usuario existe
            if (!datos[usuario]) {
                throw new Error(`El usuario ${usuario} no existe`);
            }
            
            // Buscar el gasto por ID
            const gastoIndex = datos[usuario].findIndex(gasto => gasto.id === gastoId);
            
            // Verificar que el gasto existe
            if (gastoIndex === -1) {
                throw new Error(`El gasto con ID ${gastoId} no existe para el usuario ${usuario}`);
            }
            
            // CORRECCIÓN: Asegurarnos de que el ID se mantiene y reemplazar completamente el objeto
            // El test espera que el objeto se reemplace completamente, no que se fusionen propiedades
            datos[usuario][gastoIndex] = { ...nuevosDatos, id: gastoId };
            
            // Escribir los datos actualizados al fichero
            return fs.writeFile(ficheroDatos, JSON.stringify(datos, null, 2));
        });
}
// Debe devolver una promesa. Cuando se resuelva se debe haber eliminado el gasto del usuario
// y actualizado el fichero de datos
function borrarGastoUsuario(usuario, gastoId) {
    return fs.readFile(ficheroDatos, 'utf8')
        .then(datosJson => {
            const datos = JSON.parse(datosJson);
            
            // Verificar que el usuario existe
            if (!datos[usuario]) {
                throw new Error(`El usuario ${usuario} no existe`);
            }
            
            // Buscar el gasto por ID
            const gastoIndex = datos[usuario].findIndex(gasto => gasto.id === gastoId);
            
            // Verificar que el gasto existe
            if (gastoIndex === -1) {
                throw new Error(`El gasto con ID ${gastoId} no existe para el usuario ${usuario}`);
            }
            
            // Eliminar el gasto
            datos[usuario].splice(gastoIndex, 1);
            
            // Escribir los datos actualizados al fichero
            return fs.writeFile(ficheroDatos, JSON.stringify(datos, null, 2));
        });
}

// Exportación de funciones
// Normalmente en NodeJS se utiliza el sistema CommonJS,
// pero se ha configurado el proyecto para que utilice módulos indicando
// 'type = module' en el archivo 'package.json'
export {
    obtenerGastosUsuario,
    anyadirGastoUsuario,
    actualizarGastoUsuario,
    borrarGastoUsuario,
    // Para poder utilizar uno distinto en los tests y no interferir con los datos reales
    cambiarFicheroDatos
}