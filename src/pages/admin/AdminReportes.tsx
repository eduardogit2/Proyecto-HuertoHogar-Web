import { useState, useEffect, useMemo } from 'react';
import { userService } from '../../services/user.service';
import { orderService } from '../../services/order.service'; 
import { productService } from '../../services/product.service'; 
import type { Pedido, Producto, Usuario } from '../../types';
import { Card, Row, Col, ListGroup, ProgressBar } from 'react-bootstrap';
import { formatearPrecio } from '../../utils/format';

export default function AdminReportes() {
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        setCargando(true);
        Promise.all([
            orderService.getAll(),    
            productService.getAll(),  
            userService.getUsuarios() 
        ])
            .then(([pedidosData, productosData, usuariosData]) => {
                setPedidos(pedidosData);
                setProductos(productosData);
                setUsuarios(usuariosData);
            })
            .catch(err => console.error("Error al cargar datos de reportes:", err))
            .finally(() => setCargando(false));
    }, []);

    const reporteVentas = useMemo(() => {
        const totalVentas = pedidos.reduce((acc, p) => acc + (p.totalFinal || 0), 0);
        const totalPedidos = pedidos.length;
        
        const pedidosPorEstado = pedidos.reduce((acc, p) => {
            const estado = p.estado || 'Desconocido';
            acc[estado] = (acc[estado] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const datosGraficoEstados = Object.entries(pedidosPorEstado).map(([label, value]) => ({
            label,
            value,
            variant: label === 'Entregado' ? 'success' : (label === 'Cancelado' ? 'danger' : (label === 'En camino' ? 'info' : 'warning'))
        }));

        return { totalVentas, totalPedidos, datosGraficoEstados };
    }, [pedidos]);

    const reporteInventario = useMemo(() => {
        const stockBajo = productos
            .filter(p => (p.stockCritico !== null && p.stock <= (p.stockCritico || 5)) || p.stock < 10)
            .sort((a, b) => a.stock - b.stock);

        const totalStockGeneral = productos.reduce((acc, p) => acc + p.stock, 0);

        const todosLosProductos = [...productos].sort((a, b) => a.stock - b.stock);

        return { stockBajo, totalStockGeneral, todosLosProductos };
    }, [productos]);

    const reporteClientes = useMemo(() => {
        const totalUsuarios = usuarios.length;
        const distribucionRoles = usuarios.reduce((acc, u) => {
            let rol = "Cliente";
            if (u.esAdmin) rol = "Admin";
            else if (u.esVendedor) rol = "Vendedor";
            
            acc[rol] = (acc[rol] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return { totalUsuarios, distribucionRoles };
    }, [usuarios]);

    if (cargando) {
        return <p className="p-4 text-center">Generando reportes...</p>;
    }

    return (
        <div className="container-fluid">
            <header className="d-flex justify-content-between align-items-center pb-3 mb-4 border-bottom">
                <h1 className="h2 texto-secundario">Reportes del Sistema</h1>
            </header>

            <Row className="g-4">
                <Col md={6} lg={4}>
                    <Card className="shadow-sm h-100">
                        <Card.Header as="h5" className="bg-success text-white">
                            <i className="bi bi-currency-dollar me-2"></i>
                            Ventas
                        </Card.Header>
                        <Card.Body>
                            <ListGroup variant="flush">
                                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                                    Ingresos Totales:
                                    <strong className="fs-5 text-success">{formatearPrecio(reporteVentas.totalVentas)}</strong>
                                </ListGroup.Item>
                                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                                    Pedidos Realizados:
                                    <strong className="fs-5">{reporteVentas.totalPedidos}</strong>
                                </ListGroup.Item>
                            </ListGroup>
                            <hr />
                            <h6>Estado de Pedidos</h6>
                            {reporteVentas.datosGraficoEstados.length > 0 ? (
                                reporteVentas.datosGraficoEstados.map(item => (
                                    <div key={item.label} className="mb-2">
                                        <div className="d-flex justify-content-between small">
                                            <span>{item.label}</span>
                                            <strong>{item.value}</strong>
                                        </div>
                                        <ProgressBar
                                            now={(item.value / reporteVentas.totalPedidos) * 100}
                                            variant={item.variant as string}
                                            style={{ height: '10px' }}
                                        />
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted small text-center">No hay ventas registradas aún.</p>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={6} lg={4}>
                    <Card className="shadow-sm h-100">
                        <Card.Header as="h5" className="bg-warning text-dark">
                            <i className="bi bi-box-seam me-2"></i>
                            Inventario
                        </Card.Header>
                        <Card.Body className="d-flex flex-column" style={{ maxHeight: '500px' }}>
                            <ListGroup variant="flush">
                                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                                    Unidades en Stock (Total):
                                    <strong className="fs-5">{reporteInventario.totalStockGeneral}</strong>
                                </ListGroup.Item>
                            </ListGroup>
                            
                            {reporteInventario.stockBajo.length > 0 && (
                                <>
                                    <hr />
                                    <h6 className="card-subtitle mb-2 text-danger fw-bold">
                                        <i className="bi bi-exclamation-triangle-fill me-1"></i>
                                        Alerta: Stock Bajo
                                    </h6>
                                    <ListGroup variant="flush" className="mb-3">
                                        {reporteInventario.stockBajo.map(p => (
                                            <ListGroup.Item key={`low-${p.id}`} className="d-flex justify-content-between align-items-center p-1 small bg-light text-danger border-danger">
                                                <span>{p.nombre}</span>
                                                <span className="badge bg-danger rounded-pill">Solo {p.stock}</span>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                </>
                            )}

                            <hr />

                            <h6 className="card-subtitle mb-2 text-muted">
                                Inventario Completo ({reporteInventario.todosLosProductos.length} items)
                            </h6>
                            <div className="flex-grow-1" style={{ overflowY: 'auto', border: '1px solid #f0f0f0', borderRadius: '4px' }}>
                                <ListGroup variant="flush">
                                    {reporteInventario.todosLosProductos.map(p => {
                                        const stockCritico = p.stockCritico || 5;
                                        const esBajo = p.stock <= stockCritico;
                                        
                                        return (
                                            <ListGroup.Item key={p.id} className="d-flex justify-content-between align-items-center p-2 small">
                                                <span className={esBajo ? 'text-danger fw-bold' : ''}>
                                                    {p.nombre}
                                                </span>
                                                <span className={`badge ${esBajo ? 'bg-danger' : 'bg-success'} rounded-pill`}>
                                                    {p.stock} {p.unidad}
                                                </span>
                                            </ListGroup.Item>
                                        );
                                    })}
                                </ListGroup>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={6} lg={4}>
                    <Card className="shadow-sm h-100">
                        <Card.Header as="h5" className="bg-primary text-white">
                            <i className="bi bi-people me-2"></i>
                            Usuarios
                        </Card.Header>
                        <Card.Body>
                            <ListGroup variant="flush">
                                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                                    Usuarios Totales:
                                    <strong className="fs-5">{reporteClientes.totalUsuarios}</strong>
                                </ListGroup.Item>
                            </ListGroup>
                            <hr />
                            <h6>Distribución de Roles</h6>
                            {Object.entries(reporteClientes.distribucionRoles).map(([label, value]) => (
                                <div key={label} className="mb-2">
                                    <div className="d-flex justify-content-between small">
                                        <span>{label}</span>
                                        <strong>{value}</strong>
                                    </div>
                                    <ProgressBar
                                        now={(value / reporteClientes.totalUsuarios) * 100}
                                        variant={label === 'Admin' ? 'danger' : (label === 'Vendedor' ? 'info' : 'primary')}
                                        style={{ height: '10px' }}
                                    />
                                </div>
                            ))}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}