import axios from 'axios';
import type { Producto, Resena } from '../types';

const API_URL = 'http://localhost:8080/api/v1/productos';

const getAuthHeader = () => {
    const token = sessionStorage.getItem('jwt_token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const productService = {
    
    getAll: async (): Promise<Producto[]> => {
        const response = await axios.get(API_URL);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return response.data.map((p: any) => ({
            ...p,
            resenas: p.resenas || [] 
        }));
    },

    getById: async (id: number): Promise<Producto> => {
        const response = await axios.get(`${API_URL}/${id}`);
        const data = response.data;
        return {
            ...data,
            resenas: data.resenas || []
        };
    },

    create: async (producto: Producto): Promise<Producto> => {
        const response = await axios.post(API_URL, producto, getAuthHeader());
        return response.data;
    },

    update: async (producto: Producto): Promise<Producto> => {
        const response = await axios.put(`${API_URL}/${producto.id}`, producto, getAuthHeader());
        return response.data;
    },

    delete: async (id: number): Promise<void> => {
        await axios.delete(`${API_URL}/${id}`, getAuthHeader());
    },

    addResena: async (productoId: number, resena: Resena): Promise<Producto> => {
        await axios.post(`${API_URL}/${productoId}/resenas`, resena, getAuthHeader());
        
        const response = await axios.get(`${API_URL}/${productoId}`);
        return {
            ...response.data,
            resenas: response.data.resenas || []
        };
    }
};