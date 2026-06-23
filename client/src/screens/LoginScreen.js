// 1. IMPORTAR DEPENDENCIAS
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';   // Hook para acceder a la función login
import { useNavigate } from 'react-router-dom';      // Para redirigir después del login

// COMPONENTE LOGINSCREEN (PANTALLA DE INICIO DE SESIÓN)
function LoginScreen() {
    // Estados para los campos del formulario y mensajes de error
    const [email, setEmail] = useState('');        // Almacena el email ingresado
    const [password, setPassword] = useState('');  // Almacena la contraseña ingresada
    const [error, setError] = useState('');        // Mensaje de error (si lo hay)
    
    // Obtener la función 'login' desde el contexto de autenticación
    const { login } = useAuth();
    // Hook para navegar programáticamente (redirigir después del login exitoso)
    const navigate = useNavigate();

    // MANEJAR EL ENVÍO DEL FORMULARIO
    const handleSubmit = async (e) => {
        e.preventDefault();   // Evitar que el formulario recargue la página
        try {
            // Llamar a la función login del contexto (que hace la petición al backend)
            await login(email, password);
            // Si el login es exitoso, redirigir a la página principal (/home)
            navigate('/home');
        } catch (err) {
            // Si ocurre un error, mostrar el mensaje devuelto por el backend o uno genérico
            setError(err.response?.data?.message || 'Error al iniciar sesión');
        }
    };

    // RENDERIZADO DEL FORMULARIO
    return (
        // Contenedor centrado con ancho máximo de 400px
        <div className="container mt-5" style={{ maxWidth: '400px' }}>
            <h2>Iniciar sesión</h2>
            
            {/* Mostrar mensaje de error si existe */}
            {error && <div className="alert alert-danger">{error}</div>}
            
            {/* Formulario de login */}
            <form onSubmit={handleSubmit}>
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
                    Ingresar
                </button>
            </form>
            
            {/* Enlace a la pantalla de registro para usuarios sin cuenta */}
            <p className="mt-3">
                ¿No tienes cuenta? <a href="/registrarse">Regístrate</a>
            </p>
        </div>
    );
}

export default LoginScreen;