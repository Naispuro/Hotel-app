// 1. IMPORTAR DEPENDENCIAS NECESARIAS
const express = require("express");
const router = express.Router();   // Crea un enrutador para agrupar las rutas de habitaciones

// 2. CARGAR EL MODELO DE HABITACIÓN (con fallback por si el nombre del archivo varía)
let Room;
try {
    Room = require('../models/roomModel');   // Intenta cargar 'roomModel.js'
} catch (e) {
    try {
        Room = require('../models/room');    // Si falla, intenta 'room.js'
    } catch (err) {
        console.error("No se encontró el modelo de Room. Revisa:");
        console.error("- ¿El archivo se llama room.js o roomModel.js?");
        console.error("- ¿Está en la carpeta 'models'?");
        process.exit(1);   // Detiene el servidor si no encuentra el modelo
    }
}

// =============================================
// RUTAS PÚBLICAS (no requieren autenticación)
// =============================================

// 3. OBTENER TODAS LAS HABITACIONES (pública)
router.get("/getallrooms", async (req, res) => {
    try {
        const rooms = await Room.find({});   // Busca todos los documentos en la colección 'rooms'
        res.send(rooms);                      // Envía el array de habitaciones al cliente
    } catch (error) {
        return res.status(400).json({ message: error.message }); // Error 400 si algo falla
    }
});

// 4. OBTENER UNA SOLA HABITACIÓN POR SU ID (pública)
router.get("/getroombyid/:roomid", async (req, res) => {
    try {
        const room = await Room.findById(req.params.roomid); // Busca por ID
        if (!room) {
            return res.status(404).json({ message: "Habitación no encontrada" });
        }
        res.json(room);   // Devuelve los datos de la habitación en formato JSON
    } catch (error) {
        console.error("Error en getroombyid:", error);
        res.status(500).json({ message: error.message });
    }
});

// =============================================
// RUTAS DE ADMINISTRACIÓN (deberían protegerse con autenticación)
// =============================================

// 5. CREAR UNA NUEVA HABITACIÓN (solo admin, aunque aquí no se protege)
router.post("/addroom", async (req, res) => {
    try {
        const newRoom = new Room(req.body);   // Crea una instancia con los datos enviados
        await newRoom.save();                 // Guarda en la base de datos
        res.status(201).json({ message: "Habitación creada exitosamente", room: newRoom });
    } catch (error) {
        console.error("Error al crear habitación:", error);
        res.status(500).json({ message: error.message });
    }
});

// 6. ACTUALIZAR UNA HABITACIÓN EXISTENTE (solo admin)
router.put("/updateroom/:id", async (req, res) => {
    try {
        const updatedRoom = await Room.findByIdAndUpdate(
            req.params.id,     // ID de la habitación a actualizar
            req.body,          // Datos nuevos (nombre, precio, etc.)
            { new: true, runValidators: true }  // Devuelve el documento actualizado y valida esquema
        );
        if (!updatedRoom) {
            return res.status(404).json({ message: "Habitación no encontrada" });
        }
        res.json({ message: "Habitación actualizada", room: updatedRoom });
    } catch (error) {
        console.error("Error al actualizar habitación:", error);
        res.status(500).json({ message: error.message });
    }
});

// 7. ELIMINAR UNA HABITACIÓN (solo admin)
router.delete("/deleteroom/:id", async (req, res) => {
    try {
        const deletedRoom = await Room.findByIdAndDelete(req.params.id);
        if (!deletedRoom) {
            return res.status(404).json({ message: "Habitación no encontrada" });
        }
        res.json({ message: "Habitación eliminada correctamente" });
    } catch (error) {
        console.error("Error al eliminar habitación:", error);
        res.status(500).json({ message: error.message });
    }
});

// 8. EXPORTAR EL ENRUTADOR para que sea usado en server.js
module.exports = router;