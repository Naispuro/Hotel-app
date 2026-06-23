// 1. IMPORTAR DEPENDENCIAS
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';  // Link para navegar sin recargar, useNavigate para redirigir programáticamente
import { useAuth } from '../contexts/AuthContext';    // Hook para acceder al estado de autenticación

function Navbar() {
    // Obtener usuario y función logout desde el contexto
    const { user, logout } = useAuth();
    const navigate = useNavigate();   // Para redirigir después de cerrar sesión

    // Función que se ejecuta al hacer clic en "Cerrar sesión"
    const handleLogout = () => {
        logout();             // Limpia el estado global y localStorage
        navigate('/login');   // Redirige al usuario a la página de login
    };

    return (
        <div>
            {/* Barra de navegación de Bootstrap */}
            <nav className="navbar navbar-expand-lg">
                {/* Logotipo / nombre del hotel (enlace a la página principal) */}
                <Link className="navbar-brand" to="/">La Amapa Rosa</Link>
                
                {/* Botón para colapsar el menú en pantallas pequeñas */}
                <button className="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>
                
                {/* Contenedor del menú que se colapsa */}
                <div className="collapse navbar-collapse" id="navbarNav">
                    {/* Lista de enlaces (alineada a la derecha con ms-auto) */}
                    <ul className="navbar-nav ms-auto">
                        {/* Si NO hay usuario autenticado, muestra opciones de registro y login */}
                        {!user ? (
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/registrarse">Registrarse</Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/login">Login</Link>
                                </li>
                            </>
                        ) : (
                            /* Si HAY usuario autenticado, muestra su nombre, "Mis reservas", "Admin" (si corresponde) y "Cerrar sesión" */
                            <>
                                <li className="nav-item">
                                    <span className="nav-link">Hola, {user.name}</span>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" to="/my-bookings">Mis reservas</Link>
                                </li>
                                {/* Solo si el usuario es administrador, muestra el enlace al panel de admin */}
                                {user.isAdmin && (
                                    <li className="nav-item">
                                        <Link className="nav-link" to="/admin">Admin</Link>
                                    </li>
                                )}
                                <li className="nav-item">
                                    {/* Botón que llama a handleLogout */}
                                    <button className="btn btn-link nav-link" onClick={handleLogout} style={{ cursor: 'pointer' }}>
                                        Cerrar sesión
                                    </button>
                                </li>
                            </>
                        )}
                    </ul>
                </div>
            </nav>
        </div>
    );
}

export default Navbar;