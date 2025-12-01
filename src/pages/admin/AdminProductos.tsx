import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../../services/product.service'; 
import type { Producto } from '../../types';
import { formatearPrecio } from '../../utils/format';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { useProductContext } from '../../context/ProductContext'; 

export default function AdminProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const { showNotification } = useNotification();
  const { usuarioActual } = useAuth(); 
  const { recargarProductos } = useProductContext(); 

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = () => {
    setCargando(true);
    productService.getAll()
      .then(data => {
        const ordenados = data.sort((a, b) => a.id - b.id);
        setProductos(ordenados);
        setCargando(false);
      })
      .catch(err => {
        console.error(err);
        showNotification('Error de conexión.', 'error');
        setCargando(false);
      });
  };

  const handleEliminar = (id: number) => {
    if (window.confirm(`¿Estás seguro de eliminar el producto ID: ${id}?`)) {
      productService.delete(id)
        .then(() => {
          showNotification('Producto eliminado.', 'success');
          recargarProductos(); 
          cargarProductos();   
        })
        .catch(() => {
          showNotification('No se puede eliminar (tiene pedidos asociados).', 'error');
        });
    }
  };

  if (cargando) return <p className="p-4">Cargando inventario...</p>;

  return (
    <div className="container-fluid">
      <header className="d-flex justify-content-between align-items-center pb-3 mb-4 border-bottom">
        <h1 className="h2 texto-secundario">Gestión de Productos</h1>
        {usuarioActual?.esAdmin && (
            <Link to="/admin/productos/nuevo" className="btn btn-primario">
            <i className="bi bi-plus-circle me-2"></i> Nuevo Producto
            </Link>
        )}
      </header>

      <div className="table-responsive">
        <table className="table table-hover shadow-sm align-middle">
          <thead className="bg-light">
            <tr>
              <th>ID</th>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Categoría</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map(producto => {
                const tieneDescuento = producto.precioConDescuento != null && producto.precioConDescuento < producto.precio;
                const precioFinal = tieneDescuento ? producto.precioConDescuento! : producto.precio;
                const esCritico = producto.stock <= (producto.stockCritico || 5);

                const imagenSrc = producto.imagen.startsWith('img/') ? `/${producto.imagen}` : producto.imagen;

                return (
                  <tr key={producto.id}>
                    <td>{producto.id}</td>
                    <td>
                        <img 
                            src={imagenSrc} 
                            alt="Producto" 
                            style={{width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px'}}
                            onError={(e) => (e.currentTarget.src = 'https://placehold.co/40x40')}
                        />
                    </td>
                    <td>
                        {producto.nombre}
                        {tieneDescuento && <span className="badge bg-warning text-dark ms-2" style={{fontSize: '0.6em'}}>OFERTA</span>}
                    </td>
                    <td>{formatearPrecio(precioFinal)}</td>
                    
                    <td>
                        <span className={`badge ${esCritico ? 'bg-danger' : 'bg-success'} fs-6`}>
                            {producto.stock}
                        </span>
                        <span className="ms-1 text-muted small">{producto.unidad}</span>
                    </td>
                    
                    <td>{producto.categoria}</td>
                    <td>
                      {usuarioActual?.esAdmin ? (
                          <>
                            <Link to={`/admin/productos/editar/${producto.id}`} className="btn btn-sm btn-warning me-2"><i className="bi bi-pencil"></i></Link>
                            <button className="btn btn-sm btn-danger" onClick={() => handleEliminar(producto.id)}><i className="bi bi-trash"></i></button>
                          </>
                      ) : (
                          <span className="text-muted small">Solo lectura</span>
                      )}
                    </td>
                  </tr>
                );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}