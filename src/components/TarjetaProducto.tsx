import type { Producto } from '../types';
import { formatearPrecio } from '../utils/format';
import StarRating from './StarRating';

interface TarjetaProductoProps {
  producto: Producto;
  onProductoClick: (producto: Producto) => void;
}

export default function TarjetaProducto({ producto, onProductoClick }: TarjetaProductoProps) {

  const calificacionPromedio = producto.resenas && producto.resenas.length > 0
    ? (producto.resenas.reduce((acc, r) => acc + r.calificacion, 0) / producto.resenas.length)
    : 0;
  
  const textoResena = producto.resenas && producto.resenas.length > 0 ? `(${producto.resenas.length})` : '';

  const tieneDescuento = producto.precioConDescuento != null && producto.precioConDescuento < producto.precio;
  const precioFinal = tieneDescuento ? producto.precioConDescuento! : producto.precio;
  
  const porcentajeDescuento = tieneDescuento 
    ? Math.round(((producto.precio - precioFinal) / producto.precio) * 100)
    : 0;

  const unidadesPluralizables = ['bolsa', 'litro', 'frasco', 'kg'];
  const unidadTexto = producto.stock !== 1 && unidadesPluralizables.includes(producto.unidad)
    ? `${producto.unidad}s` : producto.unidad;

  return (
    <div className="col-sm-6 col-md-4 mb-4">
      <div
        className="card tarjeta-producto h-100 shadow-sm"
        style={{ cursor: 'pointer' }}
        onClick={() => onProductoClick(producto)}
      >
        <img
          src={producto.imagen.startsWith('img/') ? `/${producto.imagen}` : producto.imagen}
          alt={producto.nombre}
          className="imagen-producto card-img-top"
          onError={(e) => (e.currentTarget.src = 'https://placehold.co/600x400/eeeeee/cccccc?text=Imagen+No+Disponible')}
        />
        
        {tieneDescuento && (
            <div className="position-absolute top-0 end-0 m-2 badge bg-warning text-dark shadow-sm">
                -{porcentajeDescuento}%
            </div>
        )}

        <div className="card-body d-flex flex-column">
          <h5 className="card-title text-center mb-1">{producto.nombre}</h5>
          <p className="text-center text-muted fw-light fst-italic mb-2">{producto.origen}</p>

          <div className="text-center mb-2 d-flex justify-content-center align-items-center gap-2">
            <StarRating calificacion={calificacionPromedio} />
            <span className="small text-muted">{calificacionPromedio.toFixed(1)} {textoResena}</span>
          </div>

          <p className="card-text text-center descripcion-producto">
            {producto.descripcion.substring(0, 70)}...
          </p>

          <div className="mt-auto pt-3 border-top">
            <div className="d-flex justify-content-between align-items-center">
                {tieneDescuento ? (
                  <div className="d-flex flex-column">
                    <span className="text-muted text-decoration-line-through small" style={{fontSize: '0.85rem'}}>
                        {formatearPrecio(producto.precio)}
                    </span>
                    <span className="fw-bold text-success fs-5">
                        {formatearPrecio(precioFinal)}
                    </span>
                  </div>
                ) : (
                  <span className="fw-bold fs-5" style={{color: 'var(--color-primario)'}}>
                    {formatearPrecio(precioFinal)}
                  </span>
                )}
                
                <div className="text-end">
                    <small className="d-block text-muted" style={{fontSize: '0.75rem'}}>Stock disponible</small>
                    <span className={`fw-bold ${producto.stock <= 5 ? 'text-danger' : 'text-success'}`}>
                        {producto.stock} {unidadTexto}
                    </span>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}