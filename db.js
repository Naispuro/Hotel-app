// 1. CONFIGURACIÓN ESPECIAL DE DNS (para evitar errores en Windows)
const dns = require('dns');               // Módulo nativo de Node para resolver nombres de dominio
dns.setServers(['8.8.8.8', '1.1.1.1']);  // Fuerza a usar los DNS de Google y Cloudflare (soluciona problemas de resolución en ciertas redes)

// 2. IMPORTAR MONGOOSE (librería para modelar datos y conectar con MongoDB)
const mongoose = require("mongoose");

// 3. URL DE CONEXIÓN A MONGODB ATLAS (base de datos en la nube)
//    Formato: mongodb+srv://USUARIO:CONTRASEÑA@CLUSTER/DATABASE
var mongoURL = "mongodb+srv://Nestor:NestorA@cluster0.cceb9d8.mongodb.net/Hoteldb"

// 4. CONECTAR A LA BASE DE DATOS (usando promesas)
mongoose.connect(mongoURL)
    .then(() => console.log('CONECTADO EXITOSAMENTE a MongoDB'))  // Si funciona, muestra éxito
    .catch(err => console.error('ERROR de conexión:', err.message)); // Si falla, muestra el error

// 5. OBTENER LA REFERENCIA A LA CONEXIÓN (para escuchar eventos)
var connection = mongoose.connection

// 6. ESCUCHAR EVENTOS DE LA CONEXIÓN
connection.on('error', (err) => {        // Si ocurre un error después de conectar
    console.log(`No se ha podido conectar a la base de datos: ${err.message}`);
})

connection.on('connected', () => {       // Cuando se establece la conexión exitosamente
    console.log(`se ha conectado a la base de datos: ${connection.db.databaseName}`);
})

// 7. EXPORTAR EL OBJETO MONGOOSE (para que otros archivos puedan usarlo y definir modelos)
module.exports = mongoose