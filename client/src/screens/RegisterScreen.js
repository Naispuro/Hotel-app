// 1. IMPORTAR DEPENDENCIAS
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';   // Hook para acceder a la función register
import { useNavigate } from 'react-router-dom';      // Para redirigir después del registro

// COMPONENTE REGISTERSCREEN (PANTALLA DE REGISTRO DE USUARIO)
function RegisterScreen() {
    // Estados para los campos del formulario
    const [name, setName] = useState('');           // Nombre completo del usuario
    const [email, setEmail] = useState('');         // Correo electrónico
    const [password, setPassword] = useState('');   // Contraseña
    const [error, setError] = useState('');         // Mensaje de error (si lo hay)

    // Obtener la función 'register' desde el contexto de autenticación
    const { register } = useAuth();
    // Hook para navegar programáticamente (redirigir después del registro exitoso)
    const navigate = useNavigate();

    // MANEJAR EL ENVÍO DEL FORMULARIO
    const handleSubmit = async (e) => {
        e.preventDefault();   // Evitar que el formulario recargue la página
        try {
            // Llamar a la función register del contexto (que hace la petición al backend)
            await register(name, email, password);
            // Si el registro es exitoso, redirigir a la página principal (/home)
            // Nota: register ya guarda el token y los datos del usuario automáticamente
            navigate('/home');
        } catch (err) {
            // Si ocurre un error, mostrar el mensaje devuelto por el backend o uno genérico
            setError(err.response?.data?.message || 'Error al registrarse');
        }
    };

    // RENDERIZADO DEL FORMULARIO
    return (
        // Contenedor centrado con ancho máximo de 400px (como en LoginScreen)
        <div className="container mt-5" style={{ maxWidth: '400px' }}>
            <h2>Registro</h2>
            
            {/* Mostrar mensaje de error si existe (ej: "El email ya está registrado") */}
            {error && <div className="alert alert-danger">{error}</div>}
            
            {/* Formulario de registro */}
            <form onSubmit={handleSubmit}>
                {/* Campo de nombre completo */}
                <div className="mb-3">
                    <label>Nombre completo</label>
                    <input 
                        type="text" 
                        className="form-control" 
                        value={name} 
                        onChange={e => setName(e.target.value)} 
                        required 
                    />
                </div>
                
                {/* Campo de email */}
                <div className="mb-3">
                    <label>Email</label>
                    <input 
                        type="email" 
                        className="form-control" 
                        value={email} 
                        onChange={e => setEmail(e.target.value)} 
                        required 
                    />
                </div>
                
                {/* Campo de contraseña */}
                <div className="mb-3">
                    <label>Contraseña</label>
                    <input 
                        type="password" 
                        className="form-control" 
                        value={password} 
                        onChange={e => setPassword(e.target.value)} 
                        required 
                    />
                </div>
                
                {/* Botón de envío */}
                <button type="submit" className="btn btn-primary w-100">
                    Registrarse
                </button>
            </form>
            
            {/* Enlace a la pantalla de login para usuarios que ya tienen cuenta */}
            <p className="mt-3">
                ¿Ya tienes cuenta? <a href="/login">Inicia sesión</a>
            </p>
        </div>
    );
}

export default RegisterScreen;