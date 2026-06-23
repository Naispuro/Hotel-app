// 1. IMPORTAR DEPENDENCIAS
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// COMPONENTE ADMINSCREEN (PANEL DE ADMINISTRACIÓN)
function AdminScreen() {

    // ESTADOS DEL COMPONENTE
    // Control de acceso (por password simple, ya que no tenemos autenticación completa en la demo)
    const [authorized, setAuthorized] = useState(false);
    // Lista de todas las reservas (para la pestaña "Reservas")
    const [bookings, setBookings] = useState([]);
    // Lista de todas las habitaciones (para la pestaña "Habitaciones")
    const [rooms, setRooms] = useState([]);
    // Pestaña activa: 'bookings' o 'rooms'
    const [activeTab, setActiveTab] = useState('bookings');
    // Habitación que se está editando (null si se está creando una nueva)
    const [editingRoom, setEditingRoom] = useState(null);
    // Datos del formulario para crear/editar habitación
    const [formData, setFormData] = useState({
        name: '', maxcount: '', phonenumber: '', rentperday: '', type: '', description: '', imageurls: []
    });

    // EFECTO 1: VERIFICAR CONTRASEÑA AL CARGAR EL COMPONENTE
    useEffect(() => {
        // Solicitar contraseña al usuario (ventana emergente simple)
        const pwd = prompt("Ingrese la contraseña de administrador:");
        if (pwd === "admin123") {   // Contraseña fija para la demo
            setAuthorized(true);
        } else {
            alert("Acceso denegado");
            window.location.href = "/home";   // Redirigir a la página principal
        }
    }, []);  // Se ejecuta solo una vez al montar el componente

    // EFECTO 2: CARGAR DATOS SI EL USUARIO ESTÁ AUTORIZADO
    useEffect(() => {
        if (authorized) {
            fetchBookings();   // Obtener todas las reservas
            fetchRooms();      // Obtener todas las habitaciones
        }
    }, [authorized]); // Depende de authorized: cuando se autoriza, se cargan los datos

    // FUNCIONES PARA OBTENER DATOS DEL BACKEND
    const fetchBookings = async () => {
        // GET /api/bookings/getallbookings (ruta protegida, debería requerir admin)
        const { data } = await axios.get('/api/bookings/getallbookings');
        setBookings(data);
    };

    const fetchRooms = async () => {
        // GET /api/rooms/getallrooms (pública, pero solo admin la usa aquí)
        const { data } = await axios.get('/api/rooms/getallrooms');
        setRooms(data);
    };

    // MANEJO DEL FORMULARIO DE HABITACIONES (CREAR / EDITAR)
    const handleRoomSubmit = async (e) => {
        e.preventDefault();   // Evitar que se recargue la página
        try {
            // Limpiar URLs vacías (eliminar strings que solo sean espacios)
            const cleanedUrls = formData.imageurls.filter(url => url.trim() !== '');
            const roomData = { ...formData, imageurls: cleanedUrls };

            if (editingRoom) {
                // Si estamos editando, hacer PUT a updateroom/:id
                await axios.put(`/api/rooms/updateroom/${editingRoom._id}`, roomData);
            } else {
                // Si es nueva, hacer POST a addroom
                await axios.post('/api/rooms/addroom', roomData);
            }
            fetchRooms();      // Refrescar la lista de habitaciones
            resetForm();       // Limpiar el formulario
        } catch (err) {
            alert('Error al guardar habitación');
        }
    };

    // Eliminar una habitación (DELETE)
    const deleteRoom = async (id) => {
        if (window.confirm('¿Eliminar habitación?')) {
            await axios.delete(`/api/rooms/deleteroom/${id}`);
            fetchRooms();      // Refrescar lista
        }
    };

    // Cancelar una reserva (cambiar estado a 'cancelada')
    const cancelBooking = async (id) => {
        if (window.confirm('¿Cancelar reserva?')) {
            await axios.put(`/api/bookings/update/${id}`, { status: 'cancelada' });
            fetchBookings();   // Refrescar lista de reservas
        }
    };

    // Limpiar el formulario y salir del modo edición
    const resetForm = () => {
        setEditingRoom(null);
        setFormData({
            name: '', maxcount: '', phonenumber: '', rentperday: '', type: '', description: '', imageurls: []
        });
    };

    // Cargar los datos de una habitación en el formulario para editarla
    const editRoom = (room) => {
        setEditingRoom(room);
        setFormData({
            ...room,
            imageurls: room.imageurls || []   // Asegurar que sea un array
        });
    };

    // Manejar el campo de URLs de imágenes (string separado por comas)
    const handleImageUrlsChange = (e) => {
        const urlsString = e.target.value;
        const urlsArray = urlsString.split(',').map(url => url.trim());
        setFormData({ ...formData, imageurls: urlsArray });
    };

    // Si no está autorizado, no mostrar nada (evita que se vea el panel antes de la contraseña)
    if (!authorized) return null;

    // RENDERIZADO DEL PANEL (UNA VEZ AUTORIZADO)
    return (
        <div className="container mt-4">
            <h1>Panel de Administración</h1>
            {/* Pestañas de navegación */}
            <ul className="nav nav-tabs mb-3">
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
                        Reservas
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'rooms' ? 'active' : ''}`} onClick={() => setActiveTab('rooms')}>
                        Habitaciones
                    </button>
                </li>
            </ul>

            {/* ============================================ */}
            {/* PESTAÑA: RESERVAS */}
            {/* ============================================ */}
            {activeTab === 'bookings' && (
                <div>
                    <h2>Todas las reservas</h2>
                    {bookings.length === 0 && <p>No hay reservas.</p>}
                    {bookings.map(b => (
                        <div key={b._id} className="card mb-2">
                            <div className="card-body">
                                <h5>{b.roomName} - {b.userName}</h5>
                                <p>
                                    {new Date(b.startDate).toLocaleDateString()} a {new Date(b.endDate).toLocaleDateString()} 
                                    - {b.totalDays} noches - ${b.totalAmount}
                                </p>
                                <p>Email: {b.userEmail} - Tel: {b.userPhone}</p>
                                <p>Estado: <strong>{b.status}</strong></p>
                                {/* Botón cancelar solo si la reserva no está cancelada */}
                                {b.status !== 'cancelada' && (
                                    <button className="btn btn-danger btn-sm" onClick={() => cancelBooking(b._id)}>
                                        Cancelar reserva
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ============================================ */}
            {/* PESTAÑA: HABITACIONES */}
            {/* ============================================ */}
            {activeTab === 'rooms' && (
                <div>
                    <h2>Gestionar habitaciones</h2>
                    <div className="row">
                        {/* Columna izquierda: formulario para crear/editar habitación */}
                        <div className="col-md-4">
                            <div className="card p-3">
                                <h4>{editingRoom ? 'Editar' : 'Nueva'} habitación</h4>
                                <form onSubmit={handleRoomSubmit}>
                                    <input type="text" className="form-control mb-2" placeholder="Nombre" 
                                        value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                                    <input type="number" className="form-control mb-2" placeholder="Capacidad" 
                                        value={formData.maxcount} onChange={e => setFormData({...formData, maxcount: e.target.value})} required />
                                    <input type="text" className="form-control mb-2" placeholder="Teléfono" 
                                        value={formData.phonenumber} onChange={e => setFormData({...formData, phonenumber: e.target.value})} required />
                                    <input type="number" step="0.01" className="form-control mb-2" placeholder="Precio por noche" 
                                        value={formData.rentperday} onChange={e => setFormData({...formData, rentperday: e.target.value})} required />
                                    <input type="text" className="form-control mb-2" placeholder="Tipo" 
                                        value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} required />
                                    <textarea className="form-control mb-2" placeholder="Descripción" 
                                        value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
                                    <input type="text" className="form-control mb-2" placeholder="URLs imágenes (separadas por comas)" 
                                        value={formData.imageurls.join(', ')} onChange={handleImageUrlsChange} />
                                    <button type="submit" className="btn btn-primary w-100">
                                        {editingRoom ? 'Actualizar' : 'Crear'}
                                    </button>
                                    {editingRoom && (
                                        <button type="button" className="btn btn-secondary w-100 mt-2" onClick={resetForm}>
                                            Cancelar edición
                                        </button>
                                    )}
                                </form>
                            </div>
                        </div>
                        {/* Columna derecha: lista de habitaciones existentes */}
                        <div className="col-md-8">
                            <div className="row">
                                {rooms.map(room => (
                                    <div key={room._id} className="col-md-6 mb-3">
                                        <div className="card">
                                            <img src={room.imageurls?.[0]} className="card-img-top" alt={room.name} 
                                                style={{height: '150px', objectFit: 'cover'}} />
                                            <div className="card-body">
                                                <h5>{room.name}</h5>
                                                <p>Precio: ${room.rentperday} / noche</p>
                                                <button className="btn btn-warning btn-sm me-2" onClick={() => editRoom(room)}>
                                                    Editar
                                                </button>
                                                <button className="btn btn-danger btn-sm" onClick={() => deleteRoom(room._id)}>
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminScreen;