import axios from 'axios';
import type { Usuario } from '../types';

const API_URL = 'http://localhost:8080/api/v1/users';

export const userService = {
    
    getUsuarios: async (): Promise<Usuario[]> => {
        // CAMBIO: sessionStorage
        const token = sessionStorage.getItem('jwt_token');
        const response = await axios.get(API_URL, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return response.data.map((u: any) => ({
            id: u.id,
            rut: u.rut,
            nombre: u.nombre,
            apellidos: u.apellidos,
            correo: u.email,
            esAdmin: u.role === 'ADMIN', 
            contrasena: '',
            puntos: u.puntos || 0
        }));
    },

    getUsuarioById: async (id: number): Promise<Usuario> => {
        const token = sessionStorage.getItem('jwt_token');
        const response = await axios.get(`${API_URL}/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const u = response.data;
        return {
            id: u.id,
            rut: u.rut,
            nombre: u.nombre,
            apellidos: u.apellidos,
            correo: u.email,
            esAdmin: u.role === 'ADMIN',
            contrasena: '',
            puntos: u.puntos !== undefined ? u.puntos : 0 
        };
    },

    updateUsuario: async (usuario: Usuario): Promise<Usuario> => {
        const token = sessionStorage.getItem('jwt_token');
        
        const payload = {
            nombre: usuario.nombre,
            apellidos: usuario.apellidos,
            rut: usuario.rut,
            email: usuario.correo,
            role: usuario.esAdmin ? 'ADMIN' : 'USER', 
            password: usuario.contrasena ? usuario.contrasena : null 
        };

        await axios.put(`${API_URL}/${usuario.id}`, payload, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        return usuario;
    },

    deleteUsuario: async (id: number): Promise<void> => {
        const token = sessionStorage.getItem('jwt_token');
        await axios.delete(`${API_URL}/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
    }
};