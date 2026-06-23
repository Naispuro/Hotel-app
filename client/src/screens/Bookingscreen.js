// 1. IMPORTAR DEPENDENCIAS
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom"; // Obtener ID de la URL y navegar
import { useAuth } from "../contexts/AuthContext";        // Hook para saber si el usuario está autenticado

// =============================================
// COMPONENTE PRINCIPAL: BOOKINGSCREEN (PANTALLA DE RESERVA)
// =============================================
function Bookingscreen() {
    // Obtener el ID de la habitación desde la URL (ej: /book/12345)
    const { roomid } = useParams();
    const navigate = useNavigate();   // Para redirigir después de reservar
    const { user } = useAuth();       // Obtener el usuario autenticado (puede ser null)

    // Estados para el manejo de carga y errores
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [room, setRoom] = useState(null);        // Datos de la habitación

    // Estados del formulario
    const [startDate, setStartDate] = useState("");   // Fecha de entrada (string en formato YYYY-MM-DD)
    const [endDate, setEndDate] = useState("");       // Fecha de salida
    const [totalDays, setTotalDays] = useState(0);    // Número de noches
    const [totalAmount, setTotalAmount] = useState(0); // Precio total

    // Datos del cliente (precargar nombre y email si el usuario está logueado)
    const [userName, setUserName] = useState(user?.name || "");
    const [userEmail, setUserEmail] = useState(user?.email || "");
    const [userPhone, setUserPhone] = useState("");
    const [submitting, setSubmitting] = useState(false); // Indica si se está enviando la reserva

    // =============================================
    // EFECTO 1: OBTENER LOS DATOS DE LA HABITACIÓN
    // =============================================
    useEffect(() => {
        const fetchRoom = async () => {
            try {
                setLoading(true);
                const { data } = await axios.get(`/api/rooms/getroombyid/${roomid}`);
                setRoom(data);
                setError(false);
            } catch (err) {
                console.error(err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchRoom();
    }, [roomid]); // Se ejecuta cada vez que cambia el roomid (en la URL)

    // =============================================
    // EFECTO 2: CALCULAR TOTAL DE DÍAS Y PRECIO AL CAMBIAR FECHAS
    // =============================================
    useEffect(() => {
        if (startDate && endDate && room) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            const days = (end - start) / (1000 * 3600 * 24); // Diferencia en milisegundos → días
            if (days > 0) {
                setTotalDays(days);
                setTotalAmount(days * room.rentperday);
            } else {
                setTotalDays(0);
                setTotalAmount(0);
            }
        } else {
            setTotalDays(0);
            setTotalAmount(0);
        }
    }, [startDate, endDate, room]);

    // =============================================
    // FUNCIÓN PARA ENVIAR LA RESERVA AL BACKEND
    // =============================================
    const handleBooking = async () => {
        // Validaciones básicas
        if (!startDate || !endDate) {
            alert("Selecciona las fechas de entrada y salida");
            return;
        }
        if (totalDays <= 0) {
            alert("La fecha de salida debe ser posterior a la fecha de entrada");
            return;
        }
        if (!userName.trim() || !userEmail.trim() || !userPhone.trim()) {
            alert("Por favor completa todos tus datos");
            return;
        }

        // Verificar que el usuario esté autenticado (aunque la ruta ya está protegida, es una doble comprobación)
        if (!user) {
            alert("Debes iniciar sesión para reservar");
            navigate("/login");
            return;
        }

        // Armar el objeto con los datos de la reserva
        const bookingData = {
            roomId: roomid,
            roomName: room.name,
            startDate: new Date(startDate).toISOString(), // Convertir a formato ISO (estándar)
            endDate: new Date(endDate).toISOString(),
            totalDays,
            totalAmount,
            userName,
            userEmail,
            userPhone,
            userId: user._id || user.id   // El ID del usuario autenticado (puede venir como _id o id)
        };

        try {
            setSubmitting(true);
            // Enviar la reserva al backend (la ruta está protegida, por eso el token se envía automáticamente)
            await axios.post("/api/bookings/create", bookingData);
            alert("¡Reserva creada con éxito!");
            navigate("/my-bookings");  // Redirigir a "Mis reservas" para que el usuario vea su reserva
        } catch (err) {
            console.error("Error completo:", err);
            // Mostrar el mensaje de error específico que devuelve el backend (ej: disponibilidad)
            const errorMsg = err.response?.data?.message || "Error al crear la reserva. Intenta más tarde.";
            alert(errorMsg);
        } finally {
            setSubmitting(false);
        }
    };

    // Mientras carga la habitación, mostrar mensaje
    if (loading) return <div className="text-center mt-5">Cargando habitación...</div>;
    // Si hay error, mostrar mensaje de error
    if (error) return <div className="alert alert-danger">Error al cargar la habitación.</div>;
    // Si no hay datos de la habitación (aún), no mostrar nada
    if (!room) return null;

    // Una vez que tenemos los datos, renderizar el formulario
    return (
        <div className="container mt-4">
            <h1>Reservar: {room.name}</h1>
            <div className="row">
                {/* Columna izquierda: imagen y descripción */}
                <div className="col-md-6">
                    <img
                        src={room.imageurls?.[0] || "https://via.placeholder.com/400x300?text=Sin+imagen"}
                        className="img-fluid rounded"
                        alt={room.name}
                    />
                    <p className="mt-3">{room.description}</p>
                </div>

                {/* Columna derecha: formulario */}
                <div className="col-md-6">
                    <div className="card shadow-sm p-3">
                        <h4 className="text-primary">${room.rentperday} / noche</h4>
                        <hr />

                        {/* Selector de fecha de entrada */}
                        <div className="mb-3">
                            <label className="form-label">Fecha de entrada</label>
                            <input
                                type="date"
                                className="form-control"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>

                        {/* Selector de fecha de salida */}
                        <div className="mb-3">
                            <label className="form-label">Fecha de salida</label>
                            <input
                                type="date"
                                className="form-control"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>

                        {/* Resumen del total (aparece solo si hay fechas válidas) */}
                        {totalDays > 0 && (
                            <div className="alert alert-info">
                                <strong>{totalDays} noche(s)</strong> → Total: <strong>${totalAmount}</strong>
                            </div>
                        )}

                        {/* Datos personales (nombre, email, teléfono) */}
                        <h5 className="mt-3">Datos personales</h5>
                        <div className="mb-3">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Nombre completo"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <input
                                type="email"
                                className="form-control"
                                placeholder="Correo electrónico"
                                value={userEmail}
                                onChange={(e) => setUserEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <input
                                type="tel"
                                className="form-control"
                                placeholder="Teléfono"
                                value={userPhone}
                                onChange={(e) => setUserPhone(e.target.value)}
                                required
                            />
                        </div>

                        {/* Botón de confirmar reserva (se deshabilita mientras se envía) */}
                        <button
                            className="btn btn-success w-100"
                            onClick={handleBooking}
                            disabled={submitting}
                        >
                            {submitting ? "Procesando..." : "Confirmar reserva"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Bookingscreen;