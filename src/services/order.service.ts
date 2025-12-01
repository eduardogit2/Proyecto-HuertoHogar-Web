import axios from 'axios';
import type { CarritoItem, Pedido } from '../types';

const API_URL = 'http://localhost:8080/api/v1/pedidos';

const getAuthHeader = () => {
    const token = sessionStorage.getItem('jwt_token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapearPedidoBackendAFrontend = (pedidoBackend: any): Pedido => {
    if (!pedidoBackend) {
        throw new Error("Datos de pedido inválidos");
    }

    let itemsSeguros: CarritoItem[] = [];
    
    if (pedidoBackend.detalles && Array.isArray(pedidoBackend.detalles)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        itemsSeguros = pedidoBackend.detalles.map((d: any) => {
            const producto = d.producto || {};
            return {
                id: producto.id || 0,
                nombre: producto.nombre || 'Producto no disponible',
                precio: d.precioUnitario || 0,
                cantidad: d.cantidad || 0,
                unidad: producto.unidad || 'unidad'
            };
        });
    }

    return {
        ...pedidoBackend,
        items: itemsSeguros,
        totalFinal: pedidoBackend.total || 0,
        usuario: pedidoBackend.usuario || { correo: 'Desconocido', nombre: 'Cliente' } 
    };
};

export const orderService = {
    getAll: async (): Promise<Pedido[]> => {
        const response = await axios.get(API_URL, getAuthHeader());
        if (!Array.isArray(response.data)) return [];
        return response.data.map(mapearPedidoBackendAFrontend);
    },

    getMisPedidos: async (): Promise<Pedido[]> => {
        const response = await axios.get(`${API_URL}/mis-pedidos`, getAuthHeader());
        if (!Array.isArray(response.data)) return [];
        return response.data.map(mapearPedidoBackendAFrontend);
    },

    crearPedido: async (carrito: CarritoItem[], direccion: string, emailUsuario: string, usarPuntos: boolean): Promise<Pedido> => {
        const payload = {
            emailUsuario: emailUsuario,
            direccion: direccion,
            usarPuntos: usarPuntos,
            items: carrito.map(item => ({
                productoId: item.id,
                cantidad: item.cantidad
            }))
        };

        const response = await axios.post(API_URL, payload, getAuthHeader());
        return mapearPedidoBackendAFrontend(response.data);
    },

    actualizarEstado: async (id: number, nuevoEstado: string): Promise<Pedido> => {
        const response = await axios.patch(`${API_URL}/${id}/estado`, { estado: nuevoEstado }, getAuthHeader());
        return mapearPedidoBackendAFrontend(response.data);
    }
};