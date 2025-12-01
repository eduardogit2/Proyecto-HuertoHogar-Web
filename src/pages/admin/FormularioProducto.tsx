import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../../services/product.service'; 
import type { Producto } from '../../types';
import { formatearPrecio } from '../../utils/format';
import { useNotification } from '../../context/NotificationContext';
import { useProductContext } from '../../context/ProductContext'; 

const productoVacio: Partial<Producto> = {
  nombre: '',
  descripcion: '',
  precio: 0,
  stock: 0,
  stockCritico: 0,
  categoria: '',
  origen: '',
  unidad: '',
  etiqueta: 'Normal',
  imagen: 'img/default.jpg'
};

export default function FormularioProducto() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const esModoEdicion = Boolean(id);
  const { showNotification } = useNotification();
  const { recargarProductos } = useProductContext(); 

  const [producto, setProducto] = useState<Partial<Producto>>(productoVacio);
  const [descuento, setDescuento] = useState(0);
  const [categorias] = useState<string[]>(['Frutas', 'Verduras', 'Lácteos', 'Orgánicos']); 
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
        setCargando(true);
        try {
            if (esModoEdicion && id) {
                const data = await productService.getById(Number(id));
                setProducto(data);

                if (data.precioConDescuento && data.precioConDescuento < data.precio) {
                    const diferencia = data.precio - data.precioConDescuento;
                    const porcentaje = Math.round((diferencia / data.precio) * 100);
                    setDescuento(porcentaje);
                } else {
                    setDescuento(0);
                }
            } else {
                setProducto(productoVacio);
                setDescuento(0);
            }
        } catch (error) {
            console.error("Error cargando producto:", error);
            showNotification("Error al cargar los datos del producto.", 'error');
        } finally {
            setCargando(false);
        }
    };
    cargarDatos();
  }, [id, esModoEdicion]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const valor = (type === 'number') ? Number(value) : value;
    
    setProducto(prev => ({
      ...prev,
      [name]: valor
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!producto.nombre || producto.nombre.length < 3) {
      showNotification("El nombre es requerido (mínimo 3 letras).", 'error');
      return;
    }
    if (!producto.precio || producto.precio <= 0) {
      showNotification("El precio debe ser mayor a 0.", 'error');
      return;
    }

    const precioNum = Number(producto.precio);
    const precioConDescuento = descuento > 0 
        ? Math.round(precioNum * (1 - descuento / 100)) 
        : null; 
    
    const etiqueta = descuento > 0 ? 'Oferta' : 'Normal';

    const productoFinal: Producto = {
      id: esModoEdicion ? Number(id) : 0,
      nombre: producto.nombre!,
      descripcion: producto.descripcion || '',
      categoria: producto.categoria || 'General',
      origen: producto.origen || '',
      unidad: producto.unidad || 'unidad',
      imagen: producto.imagen || 'img/default.jpg',
      resenas: producto.resenas || [],
      precio: precioNum,
      stock: Number(producto.stock) || 0,
      stockCritico: Number(producto.stockCritico) || 5,
      precioConDescuento: precioConDescuento !== null ? precioConDescuento : undefined, 
      etiqueta: etiqueta,
    };

    try {
        if (esModoEdicion) {
            await productService.update(productoFinal);
            showNotification('¡Producto actualizado correctamente!', 'success');
        } else {
            await productService.create(productoFinal);
            showNotification('¡Producto creado correctamente!', 'success');
        }
        
        recargarProductos(); 
        navigate('/admin/productos');
    } catch (error) {
        console.error(error);
        showNotification('Error al guardar el producto.', 'error');
    }
  };

  if (cargando) return <p className="p-5 text-center">Cargando formulario...</p>;

  return (
    <div className="container-fluid">
      <header className="d-flex justify-content-between align-items-center pb-3 mb-4 border-bottom">
        <h1 className="h2 texto-secundario">
          {esModoEdicion ? 'Editar Producto' : 'Crear Nuevo Producto'}
        </h1>
        <Link to="/admin/productos" className="btn btn-secundario">
          <i className="bi bi-arrow-left me-1"></i> Volver a la lista
        </Link>
      </header>

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="id" className="form-label">Código (ID)</label>
                <input
                  type="text"
                  className="form-control"
                  value={producto.id || 'Automático'}
                  disabled
                />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="nombre" className="form-label">Nombre</label>
                <input type="text" className="form-control" id="nombre" name="nombre" value={producto.nombre} onChange={handleChange} required />
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="descripcion" className="form-label">Descripción</label>
              <textarea className="form-control" id="descripcion" name="descripcion" rows={3} value={producto.descripcion} onChange={handleChange}></textarea>
            </div>

            <div className="row">
              <div className="col-md-4 mb-3">
                <label htmlFor="precio" className="form-label">Precio Original</label>
                <input type="number" className="form-control" id="precio" name="precio" value={producto.precio} onChange={handleChange} required min="0" />
              </div>
              <div className="col-md-4 mb-3">
                <label htmlFor="descuento" className="form-label">Descuento (%)</label>
                <input 
                    type="number" 
                    className="form-control" 
                    id="descuento" 
                    value={descuento} 
                    onChange={(e) => setDescuento(Number(e.target.value))} 
                    min="0" max="100" 
                />
              </div>
              <div className="col-md-4 mb-3">
                <label>Precio Final (Vista Previa)</label>
                <input
                  type="text"
                  className="form-control"
                  value={formatearPrecio(descuento > 0 ? (producto.precio || 0) * (1 - descuento / 100) : (producto.precio || 0))}
                  readOnly
                  disabled
                  style={{ backgroundColor: descuento > 0 ? '#fff3cd' : '#e9ecef', fontWeight: 'bold' }}
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="stock" className="form-label">Stock</label>
                <input type="number" className="form-control" id="stock" name="stock" value={producto.stock} onChange={handleChange} required min="0" />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="stockCritico" className="form-label">Stock Crítico</label>
                <input type="number" className="form-control" id="stockCritico" name="stockCritico" value={producto.stockCritico || 0} onChange={handleChange} min="0" />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="categoria" className="form-label">Categoría</label>
                <select className="form-select" id="categoria" name="categoria" value={producto.categoria} onChange={handleChange} required>
                  <option value="" disabled>Selecciona una categoría</option>
                  {categorias.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="categoriaNueva" className="form-label">O escribe una nueva categoría</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ej: Congelados"
                  onChange={(e) => setProducto(prev => ({ ...prev, categoria: e.target.value }))}
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="origen" className="form-label">Origen</label>
                <input type="text" className="form-control" id="origen" name="origen" value={producto.origen} onChange={handleChange} required />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="unidad" className="form-label">Unidad</label>
                <input type="text" className="form-control" id="unidad" name="unidad" value={producto.unidad} onChange={handleChange} required placeholder="Ej: kg, bolsa, frasco" />
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="imagen" className="form-label">Ruta de Imagen</label>
              <input type="text" className="form-control" id="imagen" name="imagen" value={producto.imagen} onChange={handleChange} placeholder="Ej: img/prod1.jpg" />
            </div>

            <div className="d-flex justify-content-end">
              <Link to="/admin/productos" className="btn btn-secondary me-2">Cancelar</Link>
              <button type="submit" className="btn btn-primario">
                {esModoEdicion ? 'Guardar Cambios' : 'Crear Producto'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}