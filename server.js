// 1. IMPORTAR DEPENDENCIAS PRINCIPALES
const express = require("express");   // Framework para crear el servidor web
const app = express();                // Instancia de la aplicación Express

// 2. IMPORTAR CONFIGURACIÓN DE BASE DE DATOS Y RUTAS
const dbConfig = require("./db");          // Archivo que conecta con MongoDB
const roomsRoute = require('./routes/roomsRoute')        // Rutas para habitaciones
const bookingsRoute = require('./routes/bookingsRoute'); // Rutas para reservas
const userRoute = require('./routes/userRoute');         // Rutas para usuarios (login/registro)

// 3. MIDDLEWARE PARA ENTENDER DATOS EN FORMATO JSON
app.use(express.json());   // Permite que el servidor reciba peticiones con cuerpo en JSON 

// 4. REGISTRAR LAS RUTAS (END POINTS) DE LA API
app.use('/api/users', userRoute);       // Todas las rutas de userRoute empezarán con /api/users
app.use('/api/rooms' , roomsRoute)      // Todas las rutas de roomsRoute empezarán con /api/rooms
app.use('/api/bookings', bookingsRoute); // Todas las rutas de bookingsRoute empezarán con /api/bookings

// 5. CONFIGURAR EL PUERTO Y ARRANCAR EL SERVIDOR
const port = process.env.PORT || 5000;   // Usa el puerto definido en variables de entorno o el 5000 por defecto
app.listen(port, () => console.log(`Servidor de node funcionando usando nodemon`)); // Inicia el servidor y muestra un mensaje en consola
