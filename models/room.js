// 1. IMPORTAR MONGOOSE (para definir el modelo y el esquema)
const mongoose = require('mongoose');

// 2. DEFINIR EL ESQUEMA (la estructura que tendrá cada habitación en la base de datos)
//    rommSchema tiene un typo (debería ser roomSchema), pero funciona igual.
const rommSchema = mongoose.Schema({
    // Campo: nombre de la habitación (obligatorio)
    name: {
        type: String,      // Tipo de dato: texto
        required: true     // Es obligatorio (no puede estar vacío)
    },
    // Campo: capacidad máxima de personas (obligatorio)
    maxcount: {
        type: Number,      // Tipo de dato: número
        required: true
    },
    // Campo: número de teléfono de contacto (obligatorio)
    phonenumber: {
        type: Number,      // Tipo: número (en proyectos reales se usa String para respetar ceros iniciales)
        required: true
    },
    // Campo: precio por noche (obligatorio)
    rentperday: {
        type: Number,
        required: true
    },
    // Campo: array de URLs de imágenes (no obligatorio, por eso no lleva "required")
    imageurls: [],         // Es un array vacío por defecto, puede contener strings
    // Campo: array de reservas actuales (se usa para lógica de disponibilidad)
    currentbookings: [],   // Igualmente un array, se llenará con datos de reserva
    // Campo: tipo de habitación (ej: Deluxe, Suite, Económica, etc.) - obligatorio
    type: {
        type: String,
        required: true
    },
    // Campo: descripción larga de la habitación (obligatorio)
    description: {
        type: String,
        required: true
    }
}, {
    // Opción adicional: timestamps agrega automáticamente dos campos: createdAt y updatedAt
    timestamps: true,      // Mongoose añadirá fecha de creación y fecha de última modificación
})

// 3. CREAR EL MODELO (la colección en MongoDB se llamará "rooms")
//    El primer argumento es el nombre singular que usa Mongoose internamente, pero la colección se llamará "rooms" (en plural y minúsculas)
const roomModel = mongoose.model('rooms', rommSchema)

// 4. EXPORTAR EL MODELO para poder usarlo en otros archivos (rutas, controladores, etc.)
module.exports = roomModel