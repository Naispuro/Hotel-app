// 1. IMPORTAR JSONWEBTOKEN (para verificar tokens)
const jwt = require('jsonwebtoken');

// MIDDLEWARE: PROTEGE RUTAS (VERIFICA TOKEN VÁLIDO)
// Este middleware se ejecuta ANTES de la ruta real. Si el token es válido,
// añade los datos del usuario a 'req.user' y llama a 'next()' para continuar.
// Si no, devuelve error 401 (no autorizado).
const protect = async (req, res, next) => {
    let token;
    // El token suele venir en el header 'Authorization' con el formato 'Bearer <token>'
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Extraer el token quitando la palabra 'Bearer '
            token = req.headers.authorization.split(' ')[1];
            // Verificar el token usando la misma clave secreta con la que se firmó
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto');
            // Adjuntar los datos decodificados (id, isAdmin) al objeto 'req' para que las rutas posteriores lo usen
            req.user = decoded;
            // Continuar con la siguiente función (la ruta correspondiente)
            next();
        } catch (error) {
            // Si el token es inválido o ha expirado
            res.status(401).json({ message: 'Token inválido o expirado' });
        }
    } else {
        // No hay token o no tiene el formato correcto
        res.status(401).json({ message: 'No autorizado, token requerido' });
    }
};

// MIDDLEWARE: RESTRINGE A SOLO ADMINISTRADORES
// Debe usarse DESPUÉS de 'protect' (para que 'req.user' ya exista).
// Si el usuario autenticado tiene isAdmin = true, continúa; si no, error 403.
const adminOnly = (req, res, next) => {
    if (req.user && req.user.isAdmin) {
        next();   // Es admin, permite el acceso
    } else {
        res.status(403).json({ message: 'Acceso denegado, solo administradores' });
    }
};

// Exportar ambos middlewares para usarlos en las rutas
module.exports = { protect, adminOnly };