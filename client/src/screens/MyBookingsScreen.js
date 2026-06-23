// 1. IMPORTAR DEPENDENCIAS
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';  // Hook para saber quién es el usuario

// COMPONENTE: MYBOOKINGSSCREEN (MIS RESERVAS)
function MyBookingsScreen() {
    // Estado que guarda la lista de reservas del usuario
    const [bookings, setBookings] = useState([]);
    // Estado para mostrar indicador de carga mientras se obtienen las reservas
    const [loading, setLoading] = useState(true);
    // Obtener el usuario autenticado desde el contexto (necesario para saber qué reservas pedir)
    const { user } = useAuth();

    // FUNCIÓN PARA OBTENER LAS RESERVAS DEL USUARIO
    const fetchMyBookings = async () => {
        try {
            setLoading(true);
            // Llamada al backend: GET /api/bookings/mybookings (ruta protegida)
            const { data } = await axios.get('/api/bookings/mybookings');
            setBookings(data);   // Guardar reservas en el estado
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // EFECTO: CARGAR RESERVAS CUANDO EL USUARIO ESTÉ DISPONIBLE
    useEffect(() => {
        if (user) fetchMyBookings();   // Solo cargar si hay un usuario autenticado
    }, [user]);  // Dependencia: si el usuario cambia (ej: login o logout), se vuelve a ejecutar

    // FUNCIÓN PARA CANCELAR UNA RESERVA
    const cancelBooking = async (bookingId) => {
        // Confirmación con ventana emergente (el usuario puede cancelar o aceptar)
        if (!window.confirm('¿Estás seguro de cancelar esta reserva? Esta acción no se puede deshacer.')) return;
        try {
            // Petición PUT para cambiar el estado de la reserva a 'cancelada'
            await axios.put(`/api/bookings/update/${bookingId}`, { status: 'cancelada' });
            alert('Reserva cancelada exitosamente');
            // Volver a cargar la lista de reservas para mostrar el nuevo estado
            fetchMyBookings();
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Error al cancelar la reserva';
            alert(errorMsg);
        }
    };

    // Mientras carga, mostrar un mensaje de "Cargando..."
    if (loading) return <div className="text-center mt-5">Cargando tus reservas...</div>;

    // Una vez cargadas, mostrar el listado de reservas
    return (
        <div className="container mt-4">
            <h2>Mis reservas</h2>
            {/* Si no hay reservas, mostrar un mensaje */}
            {bookings.length === 0 && <p>No tienes reservas aún.</p>}
            {/* Grid responsivo: cada reserva en una tarjeta (2 columnas en pantallas medianas) */}
            <div className="row">
                {bookings.map(booking => (
                    <div key={booking._id} className="col-md-6 mb-3">
                        <div className="card h-100">
                            <div className="card-body">
                                <h5 className="card-title">{booking.roomName}</h5>
                                <p className="card-text">
                                    <strong>Entrada:</strong> {new Date(booking.startDate).toLocaleDateString()}<br />
                                    <strong>Salida:</strong> {new Date(booking.endDate).toLocaleDateString()}<br />
                                    <strong>Noches:</strong> {booking.totalDays}<br />
                                    <strong>Total pagado:</strong> ${booking.totalAmount}
                                </p>
                                <p>
                                    <strong>Estado:</strong>{' '}
                                    {/* Color según estado: verde si confirmada, rojo si cancelada */}
                                    <span className={booking.status === 'cancelada' ? 'text-danger' : 'text-success'}>
                                        {booking.status === 'confirmada' ? 'Confirmada' : 'Cancelada'}
                                    </span>
                                </p>
                                {/* Botón de cancelar: solo visible si la reserva NO está cancelada */}
                                {booking.status !== 'cancelada' && (
                                    <button className="btn btn-danger btn-sm" onClick={() => cancelBooking(booking._id)}>
                                        Cancelar reserva
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MyBookingsScreen;