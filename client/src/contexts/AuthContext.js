// 1. IMPORTAR DEPENDENCIAS NECESARIAS DE REACT Y AXIOS
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// 2. CREAR EL CONTEXTO (un "almacén" global de autenticación)
const AuthContext = createContext();

// 3. HOOK PERSONALIZADO PARA USAR EL CONTEXTO FÁCILMENTE
export const useAuth = () => useContext(AuthContext);

// 4. PROVEEDOR DEL CONTEXTO (envuelve la aplicación y provee los datos)
export const AuthProvider = ({ children }) => {
    // Estado del usuario (null = no autenticado, objeto = autenticado)
    const [user, setUser] = useState(null);
    // Estado de carga (para saber si ya se verificó el token guardado)
    const [loading, setLoading] = useState(true);

    // EFECTO: AL INICIAR LA APP, VERIFICAR SI HAY SESIÓN GUARDADA
    useEffect(() => {
        // Intentar recuperar token y datos del usuario desde localStorage
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            // Si existen, restaurar la sesión:
            // 1. Actualizar el estado 'user' con los datos guardados
            setUser(JSON.parse(userData));
            // 2. Configurar el header 'Authorization' de axios para todas las peticiones futuras
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        // Terminar la carga (independientemente de si había sesión o no)
        setLoading(false);
    }, []); // Solo se ejecuta UNA vez al montar el componente

    // FUNCIÓN DE LOGIN
    const login = async (email, password) => {
        // Enviar petición POST al backend
        const { data } = await axios.post('/api/users/login', { email, password });
        // Guardar token y datos en localStorage (persisten aunque se cierre el navegador)
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        // Actualizar el estado global del usuario
        setUser(data.user);
        // Configurar el header de axios para futuras peticiones
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        return data; // Para que el componente que llama pueda usar la respuesta si lo necesita
    };

    // FUNCIÓN DE REGISTRO
    const register = async (name, email, password, isAdmin = false) => {
        const { data } = await axios.post('/api/users/register', { name, email, password, isAdmin });
        // Mismo proceso que en login: guardar token y datos
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        return data;
    };

    // FUNCIÓN DE LOGOUT (CIERRE DE SESIÓN)
    const logout = () => {
        // Eliminar token y datos del localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Eliminar el header de Authorization de axios
        delete axios.defaults.headers.common['Authorization'];
        // Reiniciar el estado del usuario a null
        setUser(null);
    };

    // VALOR QUE SE PROVEE A LOS COMPONENTES HIJOS
    const value = { user, loading, login, register, logout };

    // El Provider envuelve a los hijos y les pasa 'value' a través del contexto
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};