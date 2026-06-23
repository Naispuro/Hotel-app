// 1. IMPORTAR MONGOOSE PARA DEFINIR EL ESQUEMA DE USUARIO
const mongoose = require('mongoose');

// 2. DEFINIR EL ESQUEMA DE USUARIO (estructura de los datos)
const userSchema = new mongoose.Schema({
    // Nombre completo del usuario
    name: { 
        type: String, 
        required: true    // Es obligatorio
    },
    // Correo electrónico (único para evitar duplicados)
    email: { 
        type: String, 
        required: true,   // Obligatorio
        unique: true      // No puede haber dos usuarios con el mismo email
    },
    // Contraseña (en esta demo se guarda en texto plano por simplicidad)
    password: { 
        type: String, 
        required: true 
    },
    // Rol del usuario: false = cliente normal, true = administrador
    isAdmin: { 
        type: Boolean, 
        default: false    // Por defecto, los nuevos usuarios NO son admin
    },
    // Fecha de registro (se asigna automáticamente)
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

// 3. MÉTODO PARA COMPARAR CONTRASEÑAS (VERSIÓN SIMPLIFICADA PARA LA DEMO)
//    En una versión real, aquí se usaría bcrypt.compare().
//    Como tuvimos problemas con el hasheo, este método siempre retorna false
//    y la comparación se hace directamente en la ruta de login.
userSchema.methods.matchPassword = async function(enteredPassword) {
    // En la demo, la comparación de contraseñas se hace en userRoute.js
    // con una condición directa: user.password === password.
    // Por eso esta función no se usa realmente.
    return false; 
};

// 4. CREAR EL MODELO (Mongoose lo asocia con la colección 'users' en MongoDB)
const User = mongoose.model('User', userSchema);

// 5. EXPORTAR EL MODELO para usarlo en rutas (registro, login, etc.)
module.exports = User;