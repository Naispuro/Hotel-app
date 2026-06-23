// 1. IMPORTAR MONGOOSE (para definir esquemas y modelos)
const mongoose = require('mongoose');

// 2. DEFINIR EL ESQUEMA DE UNA RESERVA (estructura de los datos)
const bookingSchema = new mongoose.Schema({
    // ID de la habitación reservada (se relaciona con el modelo Room)
    roomId: {
        type: String,
        required: true     // Siempre debe indicar qué habitación se reserva
    },
    // Nombre de la habitación (se guarda para no tener que buscar en otra colección)
    roomName: {
        type: String,
        required: true
    },
    // Fecha de inicio de la reserva
    startDate: {
        type: Date,
        required: true
    },
    // Fecha de fin de la reserva
    endDate: {
        type: Date,
        required: true
    },
    // Número total de noches (se calcula automáticamente en el frontend)
    totalDays: {
        type: Number,
        required: true
    },
    // Monto total a pagar (precio por noche * totalDays)
    totalAmount: {
        type: Number,
        required: true
    },
    // Datos personales del cliente (nombre, email, teléfono)
    userName: {
        type: String,
        required: true
    },
    userEmail: {
        type: String,
        required: true
    },
    userPhone: {
        type: String,
        required: true
    },
    // ID del usuario autenticado que hizo la reserva (relación con User)
    userId: {
        type: String,
        required: true,    // Toda reserva debe pertenecer a un usuario registrado
        index: true        // Índice para búsquedas rápidas por userId (ej: "Mis reservas")
    },
    // Estado de la reserva: 'confirmada' o 'cancelada'
    status: {
        type: String,
        default: 'confirmada'   // Por defecto, recién creada está confirmada
    },
    // Fecha de creación automática (útil para saber cuándo se hizo la reserva)
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// 3. CREAR EL MODELO (Mongoose lo asocia con la colección 'bookings' en MongoDB)
const Booking = mongoose.model('Booking', bookingSchema);

// 4. EXPORTAR EL MODELO para usarlo en otros archivos (rutas, controladores)
module.exports = Booking;