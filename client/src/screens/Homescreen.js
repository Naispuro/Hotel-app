import React, { useState, useEffect } from "react";
import axios from "axios";
import { Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import QuoteWidget from "../components/QuoteWidget"; //widget de frases

function Homescreen() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                const data = (await axios.get('/api/rooms/getallrooms')).data;
                setRooms(data);
                setLoading(false);
            } catch (error) {
                console.log(error);
                setLoading(false);
            }
        };
        fetchRooms();
    }, []);

    if (loading) {
        return (
            <div className="rooms-container text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </div>
                <p className="mt-3">Cargando habitaciones...</p>
            </div>
        );
    }

    return (
        <div className="rooms-container">
            <h1 className="rooms-title">Nuestras Habitaciones</h1>
            <p className="rooms-subtitle">
                Tenemos {rooms.length} habitaciones disponibles para ti
            </p>

            {/*AQUÍ SE MUESTRA EL WIDGET DE FRASES (API PÚBLICA) */}
            <QuoteWidget />

            <div className="rooms-grid">
                {rooms.map(room => (
                    <RoomCard key={room._id} room={room} />
                ))}
            </div>
        </div>
    );
}

// =============================================
// COMPONENTE INTERNO: ROOMCARD (TARJETA DE HABITACIÓN)
// =============================================
function RoomCard({ room }) {
    const [show, setShow] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);
    const navigate = useNavigate();

    const images = room.imageurls && room.imageurls.length > 0 
        ? room.imageurls 
        : [""];
    
    const defaultImage = images[0];

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };
    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };
    const selectImage = (index) => {
        setCurrentImageIndex(index);
    };

    const goToBooking = () => {
        navigate(`/book/${room._id}`);
    };

    return (
        <>
            <div className="room-card" onClick={handleShow}>
                <div className="image-container">
                    <img 
                        src={defaultImage} 
                        className="room-image" 
                        alt={room.name}
                    />
                </div>
                <div className="room-body">
                    <div className="room-name">{room.name}</div>
                    <div className="room-type">{room.type}</div>
                    
                    <div className="room-details">
                        <div className="room-detail">
                            <span className="room-detail-label">Capacidad:</span>
                            <span className="room-detail-value">{room.maxcount} personas</span>
                        </div>
                        <div className="room-detail">
                            <span className="room-detail-label">Teléfono:</span>
                            <span className="room-detail-value">{room.phonenumber}</span>
                        </div>
                    </div>
                    
                    <div className="room-price">
                        <span className="price-amount">${room.rentperday}</span>
                        <span className="price-period"> / noche</span>
                    </div>
                    
                    <button className="room-button" onClick={(e) => {
                        e.stopPropagation();
                        handleShow();
                    }}>
                        Ver detalles
                    </button>
                </div>
            </div>

            {/* Modal con carrusel de imágenes */}
            <Modal show={show} onHide={handleClose} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>{room.name}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="modal-carousel">
                        <img 
                            src={images[currentImageIndex]} 
                            className="img-fluid rounded" 
                            alt={`${room.name} - imagen ${currentImageIndex + 1}`}
                        />
                        
                        {images.length > 1 && (
                            <>
                                <button className="carousel-control carousel-prev" onClick={prevImage}>
                                    ❮
                                </button>
                                <button className="carousel-control carousel-next" onClick={nextImage}>
                                    ❯
                                </button>
                            </>
                        )}
                    </div>
                    
                    {images.length > 1 && (
                        <div className="image-counter">
                            {currentImageIndex + 1} / {images.length}
                        </div>
                    )}
                    
                    {images.length > 1 && (
                        <div className="modal-images">
                            {images.map((img, idx) => (
                                <img 
                                    key={idx}
                                    src={img} 
                                    alt={`Vista ${idx + 1}`}
                                    className={idx === currentImageIndex ? 'active' : ''}
                                    onClick={() => selectImage(idx)}
                                />
                            ))}
                        </div>
                    )}
                    
                    <h5 className="mt-3">Descripción</h5>
                    <p>{room.description}</p>
                    <hr />
                    <div className="row">
                        <div className="col-md-6">
                            <p><strong>Tipo:</strong> {room.type}</p>
                            <p><strong>Capacidad máxima:</strong> {room.maxcount} personas</p>
                        </div>
                        <div className="col-md-6">
                            <p><strong>Precio por noche:</strong> ${room.rentperday}</p>
                            <p><strong>Teléfono:</strong> {room.phonenumber}</p>
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <button className="btn btn-secondary" onClick={handleClose}>
                        Cerrar
                    </button>
                    <button 
                        className="btn btn-primary"
                        onClick={() => {
                            handleClose();
                            goToBooking();
                        }}
                    >
                        Reservar ahora
                    </button>
                </Modal.Footer>
            </Modal>
        </>
    );
}

export default Homescreen;