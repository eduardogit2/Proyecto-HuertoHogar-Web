import { useState, useEffect } from 'react';
import { orderService } from '../../services/order.service'; 
import type { Pedido } from '../../types';
import { formatearPrecio } from '../../utils/format';
import { useNotification } from '../../context/NotificationContext';
import ModalBoleta from '../../components/ModalBoleta';

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const { showNotification } = useNotification();
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState<Pedido | null>(null);

  useEffect(() => {
    cargarPedidos();
  }, []);

  const cargarPedidos = () => {
    setCargando(true);
    orderService.getAll()
      .then(data => {
        const ordenados = data.sort((a, b) => b.id - a.id);
        setPedidos(ordenados);
        setCargando(false);
      })
      .catch(err => {
        console.error("Error al cargar pedidos:", err);
        showNotification('Error al conectar con el servidor de pedidos.', 'error');
        setCargando(false);
      });
  };

  const handleEstadoChange = async (pedidoId: number, nuevoEstado: string) => {
    try {
        const pedidoActualizado = await orderService.actualizarEstado(pedidoId, nuevoEstado);
        
        setPedidos(pedidosActuales =>
            pedidosActuales.map(p =>
                p.id === pedidoId ? pedidoActualizado : p
            )
        );
        showNotification(`Pedido #${pedidoId} actualizado a "${nuevoEstado}"`, 'success');
    } catch (error) {
        console.error("Error actualizando estado:", error);
        showNotification("Error al actualizar el estado en el servidor.", 'error');
    }
  };

  if (cargando) {
    return <p className="p-4 text-center">Cargando lista de pedidos...</p>;
  }

  return (
    <>
      <div className="container-fluid">
        <header className="d-flex justify-content-between align-items-center pb-3 mb-4 border-bottom">
          <h1 className="h2 texto-secundario">Gestión de Pedidos</h1>
          <button className="btn btn-outline-secondary btn-sm" onClick={cargarPedidos}>
            <i className="bi bi-arrow-clockwise me-1"></i> Actualizar
          </button>
        </header>

        <div className="card shadow-sm">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Entrega</th>
                    <th>Detalle</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-4">
                        No se encontraron pedidos en la Base de Datos.
                      </td>
                    </tr>
                  ) : (
                    pedidos.map(pedido => (
                      <tr key={pedido.id}>
                        <td>#{pedido.id}</td>
                        <td>{new Date(pedido.fecha).toLocaleDateString()} {new Date(pedido.fecha).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                        <td>
                            <div className="fw-bold">{pedido.usuario?.nombre || 'Cliente'}</div>
                            <div className="small text-muted">{pedido.correoCliente || pedido.usuario?.correo}</div>
                        </td>
                        <td className="fw-bold text-success">{formatearPrecio(pedido.totalFinal || pedido.total || 0)}</td>
                        <td className="text-capitalize small">
                            {pedido.direccionEnvio && pedido.direccionEnvio.includes('Retiro') ? 
                                <span className="badge bg-info text-dark">Sucursal</span> : 
                                <span className="badge bg-secondary">Domicilio</span>
                            }
                        </td>
                        <td>
                            <button 
                                className="btn btn-sm btn-outline-info" 
                                onClick={() => setPedidoSeleccionado(pedido)}
                            >
                                <i className="bi bi-eye"></i>
                            </button>
                        </td>
                        <td>
                          <select
                            className={`form-select form-select-sm border-${
                                pedido.estado === 'Entregado' ? 'success' : 
                                pedido.estado === 'Cancelado' ? 'danger' : 'secondary'
                            }`}
                            value={pedido.estado}
                            onChange={(e) => handleEstadoChange(pedido.id, e.target.value)}
                          >
                            <option value="En preparación">En preparación</option>
                            <option value="En camino">En camino</option>
                            <option value="Enviado">Enviado</option>
                            <option value="Entregado">Entregado</option>
                            <option value="Cancelado">Cancelado</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {pedidoSeleccionado && (
          <ModalBoleta
            pedido={pedidoSeleccionado}
            onClose={() => setPedidoSeleccionado(null)}
          />
      )}
    </>
  );
}