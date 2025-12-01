import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { useProductContext } from '../context/ProductContext';
import { api } from '../services/mockApi'; 
import { orderService } from '../services/order.service'; 
import { formatearPrecio } from '../utils/format';
import type { Pedido, Direccion } from '../types'; 
import ModalBoleta from '../components/ModalBoleta';
import { Form, Row, Col } from 'react-bootstrap';

const sucursales = [
  'Santiago Centro', 'Santiago Oriente', 'Santiago Poniente',
  'Concepción', 'Viña del Mar', 'Puerto Montt',
  'Villarrica', 'Nacimiento', 'Valparaíso'
];

export default function Compra() {
  const { usuarioActual, recargarUsuario } = useAuth();
  
  const { carrito, totalCarrito } = useCart(); 
  const { showNotification } = useNotification();
  const { recargarProductos } = useProductContext();
  const navigate = useNavigate();

  const [metodoEntrega, setMetodoEntrega] = useState<'sucursal' | 'domicilio' | ''>('');
  const [sucursalSeleccionada, setSucursalSeleccionada] = useState('');
  const [opcionDireccion, setOpcionDireccion] = useState('nueva');
  const [calle, setCalle] = useState('');
  const [usarPuntos, setUsarPuntos] = useState(false);
  const [boleta, setBoleta] = useState<Pedido | null>(null);
  
  const [procesando, setProcesando] = useState(false);

  const [regiones, setRegiones] = useState<Record<string, string[]>>({});
  const [comunas, setComunas] = useState<string[]>([]);
  const [regionSeleccionada, setRegionSeleccionada] = useState('');
  const [comunaSeleccionada, setComunaSeleccionada] = useState('');

  useEffect(() => {
    api.getRegionesYComunas().then(setRegiones);
  }, []);

  useEffect(() => {
    if (regionSeleccionada && regiones[regionSeleccionada]) {
      setComunas(regiones[regionSeleccionada]);
      setComunaSeleccionada('');
    } else {
      setComunas([]);
    }
  }, [regionSeleccionada, regiones]);

  const puntosUsuario = usuarioActual?.puntos || 0;

  const totalFinal = useMemo(() => {
    let total = totalCarrito;
    if (usarPuntos) {
      total = Math.max(0, total - puntosUsuario);
    }
    return total;
  }, [totalCarrito, usarPuntos, puntosUsuario]);

  const handleFinalizarCompra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (procesando) return;

    if (!usuarioActual) {
      showNotification("Error: Inicia sesión.", 'error');
      navigate('/ingreso');
      return;
    }

    let direccionFinal = '';

    if (!metodoEntrega) {
      showNotification('Selecciona método de entrega.', 'error');
      return;
    }

    if (metodoEntrega === 'sucursal') {
      if (!sucursalSeleccionada) {
        showNotification('Selecciona una sucursal.', 'error');
        return;
      }
      direccionFinal = `Retiro en Sucursal: ${sucursalSeleccionada}`;
    } else if (metodoEntrega === 'domicilio') {
      if (opcionDireccion === 'nueva') {
        if (!calle || !comunaSeleccionada || !regionSeleccionada) {
          showNotification('Completa la dirección.', 'error');
          return;
        }
        direccionFinal = `${calle}, ${comunaSeleccionada}, ${regionSeleccionada}`;
      } else {
        const indice = parseInt(opcionDireccion.replace('guardada-', ''));
        const dir = usuarioActual!.direcciones?.[indice];
        if (dir) {
          direccionFinal = `${dir.calle}, ${dir.ciudad}, ${dir.region}`;
        } else {
          showNotification('Dirección inválida.', 'error');
          return;
        }
      }
    }

    setProcesando(true);

    try {
      const pedidoCreado = await orderService.crearPedido(
        carrito,
        direccionFinal,
        usuarioActual!.correo,
        usarPuntos
      );

      localStorage.setItem('carrito', '[]'); 
      
      recargarProductos();     
      await recargarUsuario(); 
      
      setBoleta(pedidoCreado);
      showNotification('¡Compra exitosa!', 'success');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Error compra:", error);
      if (error.response?.status === 403) {
          showNotification('Error de permisos. Revisa tu sesión.', 'error');
      } else {
          showNotification('Error al procesar pedido. Revisa el stock.', 'error');
      }
    } finally {
      setProcesando(false);
    }
  };

  return (
    <>
      <main className="container my-5">
        <div className="row justify-content-center">
          <div className="col-md-8">
            <Form onSubmit={handleFinalizarCompra}>
              <div className="card shadow-lg p-4">
                <h2 className="card-title text-center mb-4" style={{ color: 'var(--color-primario)' }}>Finalizar Compra</h2>

                <div id="resumen-compra">
                  {carrito.length === 0 ? (
                    <div className="text-center text-muted fst-italic mt-4">
                      Tu carrito está vacío. <Link to="/productos">¡Vuelve a la tienda!</Link>
                    </div>
                  ) : (
                    carrito.map(item => (
                      <div key={item.id} className="d-flex justify-content-between align-items-center border-bottom py-2">
                        <div>
                          <strong>{item.nombre}</strong>
                          <p className="mb-0 text-muted small">{formatearPrecio(item.precio)} x {item.cantidad} {item.unidad}</p>
                        </div>
                        <span>{formatearPrecio(item.precio * item.cantidad)}</span>
                      </div>
                    ))
                  )}
                </div>

                {puntosUsuario > 0 && (
                  <div className="mt-4 card p-3">
                    <h5>Puntos de Fidelización</h5>
                    <Form.Check
                      type="checkbox"
                      id="usarPuntosCheckbox"
                      label={`Usar mis ${puntosUsuario} puntos (Descuento: -${formatearPrecio(Math.min(totalCarrito, puntosUsuario))})`}
                      checked={usarPuntos}
                      onChange={(e) => setUsarPuntos(e.target.checked)}
                    />
                  </div>
                )}

                <hr className="my-4" />

                <Form.Group className="mb-4">
                  <Form.Label className="fw-bold">Entrega:</Form.Label>
                  <Form.Select
                    value={metodoEntrega}
                    onChange={(e) => setMetodoEntrega(e.target.value as 'sucursal' | 'domicilio' | '')}
                  >
                    <option value="" disabled>Selecciona opción</option>
                    <option value="sucursal">Retiro en sucursal</option>
                    <option value="domicilio">Envío a domicilio</option>
                  </Form.Select>
                </Form.Group>

                {metodoEntrega === 'sucursal' && (
                  <Form.Group className="mb-3">
                    <Form.Label>Sucursal:</Form.Label>
                    <Form.Select
                      value={sucursalSeleccionada}
                      onChange={(e) => setSucursalSeleccionada(e.target.value)}
                    >
                      <option value="" disabled>Selecciona sucursal</option>
                      {sucursales.map(suc => <option key={suc} value={suc}>{suc}</option>)}
                    </Form.Select>
                  </Form.Group>
                )}

                {metodoEntrega === 'domicilio' && (
                  <div className="p-3 bg-light rounded">
                    <h5 className="fw-bold">Dirección</h5>
                    <Form.Group className="mb-3">
                        <Form.Label>Guardadas</Form.Label>
                        <Form.Select
                            value={opcionDireccion}
                            onChange={(e) => setOpcionDireccion(e.target.value)}
                        >
                            <option value="nueva">Nueva dirección</option>
                            {usuarioActual?.direcciones?.map((dir: Direccion, indice: number) => ( 
                            <option key={indice} value={`guardada-${indice}`}>
                                {dir.calle}, {dir.ciudad}
                            </option>
                            ))}
                        </Form.Select>
                    </Form.Group>

                    {opcionDireccion === 'nueva' && (
                      <div>
                        <Form.Group className="mb-3">
                          <Form.Label>Calle y Número</Form.Label>
                          <Form.Control type="text" value={calle} onChange={(e) => setCalle(e.target.value)} />
                        </Form.Group>
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Región</Form.Label>
                              <Form.Select value={regionSeleccionada} onChange={(e) => setRegionSeleccionada(e.target.value)}>
                                <option value="" disabled>Selecciona región</option>
                                {Object.keys(regiones).map(r => <option key={r} value={r}>{r}</option>)}
                              </Form.Select>
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Comuna</Form.Label>
                              <Form.Select value={comunaSeleccionada} onChange={(e) => setComunaSeleccionada(e.target.value)} disabled={comunas.length === 0}>
                                <option value="" disabled>Selecciona comuna</option>
                                {comunas.map(c => <option key={c} value={c}>{c}</option>)}
                              </Form.Select>
                            </Form.Group>
                          </Col>
                        </Row>
                      </div>
                    )}
                  </div>
                )}

                <hr className="my-4" />
                <div className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total:</span>
                  <span>{formatearPrecio(totalFinal)}</span>
                </div>

                {carrito.length > 0 && (
                  <div className="d-grid mt-4">
                    <button 
                        type="submit" 
                        className="btn btn-primario btn-lg"
                        disabled={procesando}
                    >
                        {procesando ? 'Procesando...' : 'Finalizar Compra'}
                    </button>
                  </div>
                )}
                <div className="text-center mt-3">
                  <Link to="/productos" className="btn btn-link text-muted">Volver</Link>
                </div>
              </div>
            </Form>
          </div>
        </div>
      </main>

      <ModalBoleta
        pedido={boleta}
        onClose={() => {
          setBoleta(null);
          window.location.href = '/perfil';
        }}
      />
    </>
  );
}