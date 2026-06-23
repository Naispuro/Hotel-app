// 1. IMPORTAR DEPENDENCIAS DE REACT Y REACT-BOOTSTRAP
import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";  // Componentes de Bootstrap para el modal

// 2. COMPONENTE QUE RECIBE UNA HABITACIÓN COMO PROPIEDAD (PROP)
function Room({ room }) {
    // Estado local para controlar si el modal está abierto o cerrado
    const [show, setShow] = useState(false);

    // Funciones para abrir y cerrar el modal
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    return (
        // Contenedor principal con clases de Bootstrap
        <div className="row bs">
            {/* Columna de la imagen (ocupa 4 de 12 columnas en pantallas medianas) */}
            <div className="col-md-4">
                <img 
                    src={room.imageurls[0]}   // Toma la primera imagen del array de URLs
                    className="smallimg"       // Clase CSS personalizada (estilos en App.css)
                    alt={room.name}           // Texto alternativo para accesibilidad
                />
            </div>
            
            {/* Columna de la información (ocupa 7 columnas) */}
            <div className="col-md-7">
                <h1>{room.name}</h1>
                <b>
                    <p>Max count: {room.maxcount}</p>
                    <p>Phone number: {room.phonenumber}</p>
                    <p>Type: {room.type}</p>
                </b>
                {/* Botón flotante a la derecha para abrir el modal */}
                <div style={{ float: "right" }}>
                    <button className="btn btn-primary" onClick={handleShow}>
                        View Details
                    </button>
                </div>
            </div>

            {/* ============================================ */}
            {/* MODAL (VENTANA EMERGENTE) CON DETALLES DE LA HABITACIÓN */}
            {/* ============================================ */}
            <Modal show={show} onHide={handleClose}>
                {/* Cabecera del modal: título y botón de cierre */}
                <Modal.Header closeButton>
                    <Modal.Title>{room.name}</Modal.Title>
                </Modal.Header>
                
                {/* Cuerpo del modal: información detallada */}
                <Modal.Body>
                    {/* Imagen principal (también la primera) */}
                    <img src={room.imageurls[0]} className="img-fluid" alt={room.name} />
                    <p>{room.description}</p>
                    <p><strong>Precio por noche:</strong> ${room.rentperday}</p>
                    <p><strong>Capacidad máxima:</strong> {room.maxcount} personas</p>
                    <p><strong>Teléfono:</strong> {room.phonenumber}</p>
                </Modal.Body>
                
                {/* Pie del modal: botones de acción */}
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Cerrar
                    </Button>
                    <Button variant="primary" onClick={handleClose}>
                        Reservar
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default Room;