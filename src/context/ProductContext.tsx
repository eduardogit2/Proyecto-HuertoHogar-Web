import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Producto } from '../types';
import { productService } from '../services/product.service'; 

interface ProductContextType {
  productos: Producto[];
  cargando: boolean;
  actualizarStockProducto: (productoId: number, cantidadARestar: number) => Promise<boolean>;
  restaurarStockProducto: (productoId: number, cantidadARestaurar: number) => Promise<void>;
  actualizarProductoCompleto: (productoActualizado: Producto) => void;
  recargarProductos: () => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export function useProductContext() {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProductContext debe ser usado dentro de un ProductProvider');
  return context;
}

export function ProductProvider({ children }: { children: ReactNode }) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarProductos = () => {
    setCargando(true);
    productService.getAll()
      .then(data => {
        setProductos(data);
        setCargando(false);
      })
      .catch(err => {
        console.error("Error al cargar productos del servidor:", err);
        setCargando(false);
      });
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const actualizarStockProducto = async (productoId: number, cantidadARestar: number): Promise<boolean> => {
      const producto = productos.find(p => p.id === productoId);
      if (!producto || producto.stock < cantidadARestar) return false;
      
      const prodActualizado = { ...producto, stock: producto.stock - cantidadARestar };
      setProductos(prev => prev.map(p => p.id === productoId ? prodActualizado : p));
      
      return true;
  };

  const restaurarStockProducto = async (productoId: number, cantidadARestaurar: number) => {
      const producto = productos.find(p => p.id === productoId);
      if (!producto) return;
      const prodActualizado = { ...producto, stock: producto.stock + cantidadARestaurar };
      setProductos(prev => prev.map(p => p.id === productoId ? prodActualizado : p));
  };
  
  const actualizarProductoCompleto = (productoActualizado: Producto) => {
    setProductos(prev => prev.map(p => p.id === productoActualizado.id ? productoActualizado : p));
  };

  return (
    <ProductContext.Provider value={{ 
        productos, 
        cargando, 
        actualizarStockProducto, 
        restaurarStockProducto, 
        actualizarProductoCompleto,
        recargarProductos: cargarProductos 
    }}>
      {children}
    </ProductContext.Provider>
  );
}