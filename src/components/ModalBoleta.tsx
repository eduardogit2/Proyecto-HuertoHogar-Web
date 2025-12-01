import { Modal, Button } from 'react-bootstrap';
import type { Pedido } from '../types';
import { formatearPrecio } from '../utils/format';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

interface ModalBoletaProps {
  pedido: Pedido | null;
  onClose: () => void;
}

export default function ModalBoleta({ pedido, onClose }: ModalBoletaProps) {
  const { showNotification } = useNotification();
  const { usuarioActual } = useAuth();

  const handleDescargarBoleta = () => {
    if (!pedido) return;

    const contenido = `
Boleta de Compra HuertoHogar
----------------------------
Pedido: #${pedido.id}
Fecha: ${new Date(pedido.fecha).toLocaleString()}
----------------------------
Productos:
${(pedido.items || []).map(item => `  - ${item.nombre} x ${item.cantidad} ${item.unidad} - ${formatearPrecio(item.precio * item.cantidad)}`).join('\n')}
----------------------------
Total Final: ${formatearPrecio(pedido.totalFinal || pedido.total || 0)}
----------------------------
Gracias por su compra.
`;
    try {
      const blob = new Blob([contenido], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Boleta_Pedido_${pedido.id}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      showNotification('Error al descargar la boleta.', 'error');
    }
  };

  if (!pedido) return null;

  const listaItems = pedido.items || [];
  const totalMostrar = pedido.totalFinal ?? pedido.total ?? 0;
  const puntosGanados = pedido.puntosGanados ?? Math.floor(totalMostrar / 1000);

  return (
    <Modal show={pedido !== null} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Boleta de Compra</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p><strong>Número de Pedido:</strong> <span>{pedido.id}</span></p>
        <p><strong>Fecha:</strong> <span>{new Date(pedido.fecha).toLocaleString()}</span></p>
        <p><strong>Estado:</strong> <span className="badge bg-info text-dark">{pedido.estado}</span></p>
        <hr />
        
        <h6>Productos</h6>
        <ul className="list-unstyled">
          {listaItems.length === 0 ? (
            <li className="text-muted fst-italic">No hay detalles de productos disponibles.</li>
          ) : (
            listaItems.map((item, index) => (
              <li key={index} className="d-flex justify-content-between border-bottom py-1">
                <span>{item.nombre} <small className="text-muted">(x{item.cantidad} {item.unidad})</small></span>
                <span>{formatearPrecio(item.precio * item.cantidad)}</span>
              </li>
            ))
          )}
        </ul>
        
        <hr />
        <div className="d-flex justify-content-between fw-bold fs-5">
          <span>Total Final:</span>
          <span>{formatearPrecio(totalMostrar)}</span>
        </div>
        
        {usuarioActual && (
            <p className="text-center small mt-3 text-success">
            ¡Puntos acumulados en esta compra: +{puntosGanados}!
            </p>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>Cerrar</Button>
        <Button variant="primary" onClick={handleDescargarBoleta}>
          Descargar Boleta
        </Button>
      </Modal.Footer>
    </Modal>
  );
}