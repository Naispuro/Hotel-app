// 1. IMPORTAR DEPENDENCIAS NECESARIAS
const express = require('express');
const router = express.Router();          // Enrutador para agrupar rutas de usuario
const User = require('../models/userModel'); // Modelo de Usuario
const jwt = require('jsonwebtoken');      // Para generar tokens de autenticación

// =============================================
// RUTA DE REGISTRO (CREAR NUEVA CUENTA)
// =============================================
router.post('/register', async (req, res) => {
    try {
        // Extraer datos enviados desde el frontend (nombre, email, contraseña, rol)
        const { name, email, password, isAdmin } = req.body;
        
        // Normalizar el email a minúsculas para evitar duplicados (Ej: Usuario@mail.com vs usuario@mail.com)
        const normalizedEmail = email.toLowerCase();
        
        // Verificar si ya existe un usuario con ese email
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({ message: 'El email ya está registrado' });
        }
        
        // Crear una nueva instancia del usuario (aún no guardado en BD)
        const user = new User({
            name,
            email: normalizedEmail,
            password,               // En esta demo se guarda en texto plano (sin encriptar)
            isAdmin: isAdmin || false   // Si no se envía isAdmin, por defecto es false (usuario normal)
        });
        
        // Guardar el usuario en la base de datos
        await user.save();
        
        // Generar un token JWT para que el usuario quede automáticamente autenticado después del registro
        const token = jwt.sign(
            { id: user._id, isAdmin: user.isAdmin },   // Datos que se guardan dentro del token
            process.env.JWT_SECRET || 'secreto',       // Clave secreta (variable de entorno o por defecto)
            { expiresIn: '30d' }                       // El token expira en 30 días
        );
        
        // Responder al frontend con mensaje de éxito, token y datos básicos del usuario
        res.status(201).json({
            message: 'Usuario creado',
            token,
            user: { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

// =============================================
// RUTA DE LOGIN (INICIAR SESIÓN)
// =============================================
router.post('/login', async (req, res) => {
    try {
        // Extraer email y contraseña enviados desde el frontend
        const { email, password } = req.body;
        const normalizedEmail = email.toLowerCase();
        
        // Buscar el usuario en la base de datos por su email
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(400).json({ message: 'Credenciales incorrectas' });
        }
        
        // Comparar la contraseña enviada con la guardada (texto plano, sin bcrypt)
        if (user.password !== password) {
            return res.status(400).json({ message: 'Credenciales incorrectas' });
        }
        
        // Generar un nuevo token JWT para esta sesión
        const token = jwt.sign(
            { id: user._id, isAdmin: user.isAdmin },
            process.env.JWT_SECRET || 'secreto',
            { expiresIn: '30d' }
        );
        
        // Responder con token y datos del usuario
        res.json({
            message: 'Login exitoso',
            token,
            user: { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. EXPORTAR EL ENRUTADOR para que server.js lo use
module.exports = router;