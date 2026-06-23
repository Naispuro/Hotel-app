// 1. IMPORTAR DEPENDENCIAS NECESARIAS
const express = require('express');
const router = express.Router();
const Booking = require('../models/bookingsModel');    // Modelo de reservas
const { protect } = require('../middleware/authMiddleware'); // Middleware que verifica el token JWT

// CREAR UNA NUEVA RESERVA (SOLO USUARIOS AUTENTICADOS)
router.post('/create', protect, async (req, res) => {
    try {
        // Extraer los datos enviados desde el frontend (Bookingscreen.js)
        const {
            roomId, roomName, startDate, endDate, totalDays, totalAmount,
            userName, userEmail, userPhone
        } = req.body;

        // Validación: todos los campos son obligatorios
        if (!roomId || !roomName || !startDate || !endDate || !totalDays || !totalAmount || !userName || !userEmail || !userPhone) {
            return res.status(400).json({ message: "Faltan datos obligatorios" });
        }

        // Convertir las fechas de string a objeto Date para comparar
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (start >= end) {
            return res.status(400).json({ message: "La fecha de salida debe ser posterior a la fecha de entrada" });
        }

        // VALIDACIÓN DE DISPONIBILIDAD: evitar doble reserva
        // Buscar si existe alguna reserva CONFIRMADA (no cancelada) para la misma habitación
        // que se solape con el nuevo período.
        const existingBooking = await Booking.findOne({
            roomId: roomId,
            status: { $ne: 'cancelada' },   // Ignorar reservas canceladas
            // Condiciones de solapamiento de fechas:
            $or: [
                { startDate: { $lt: end, $gte: start } },        // Reserva comienza dentro del nuevo período
                { endDate: { $gt: start, $lte: end } },          // Reserva termina dentro del nuevo período
                { startDate: { $lte: start }, endDate: { $gte: end } } // Reserva engloba completamente el nuevo período
            ]
        });

        if (existingBooking) {
            return res.status(400).json({ message: "La habitación no está disponible en las fechas seleccionadas." });
        }


        // CREAR LA RESERVA (si está disponible)
        const newBooking = new Booking({
            roomId,
            roomName,
            startDate: start,
            endDate: end,
            totalDays,
            totalAmount,
            userName,
            userEmail,
            userPhone,
            userId: req.user.id,          // El ID del usuario autenticado (gracias al middleware protect)
            status: "confirmada"
        });

        const savedBooking = await newBooking.save();
        res.status(201).json({ message: "Reserva creada exitosamente", booking: savedBooking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor", error: error.message });
    }
});

// OBTENER TODAS LAS RESERVAS (SOLO ADMIN, aunque aún no se verifica el rol)
router.get('/getallbookings', protect, async (req, res) => {
    try {
        const bookings = await Booking.find();   // Devuelve todos los documentos de la colección
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// OBTENER RESERVAS DEL USUARIO AUTENTICADO ("MIS RESERVAS")
router.get('/mybookings', protect, async (req, res) => {
    try {
        // Filtra por el userId que viene del token (req.user.id)
        const bookings = await Booking.find({ userId: req.user.id });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ACTUALIZAR (CANCELAR) UNA RESERVA - CON REGLAS SEGÚN ROL
router.put('/update/:id', protect, async (req, res) => {
    try {
        const { status } = req.body;   // Nuevo estado ('cancelada' o 'confirmada')
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: "Reserva no encontrada" });

        // Determinar si el usuario autenticado es administrador o el dueño de la reserva
        const isAdmin = req.user.isAdmin === true;
        const isOwner = booking.userId === req.user.id;

        // Si no es admin ni dueño, acceso denegado
        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: "No autorizado para modificar esta reserva" });
        }

        // CASO USUARIO NORMAL (NO ADMIN): solo puede CANCELAR su propia reserva
        if (!isAdmin) {
            if (status !== 'cancelada') {
                return res.status(400).json({ message: "Solo puedes cancelar tu reserva, no cambiar a otro estado" });
            }
            if (booking.status === 'cancelada') {
                return res.status(400).json({ message: "La reserva ya está cancelada" });
            }
            booking.status = 'cancelada';
            await booking.save();
            return res.json({ message: "Reserva cancelada exitosamente", booking });
        }

        // CASO ADMINISTRADOR: puede cambiar a cualquier estado válido (cancelada o confirmada)
        if (!status || (status !== 'cancelada' && status !== 'confirmada')) {
            return res.status(400).json({ message: "Estado inválido. Usa 'cancelada' o 'confirmada'." });
        }
        booking.status = status;
        await booking.save();
        res.json({ message: "Reserva actualizada", booking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;