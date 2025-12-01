import axios from 'axios';
import type { Usuario } from '../types';

const API_URL = 'http://localhost:8080/api/v1/auth';

interface AuthResponse {
    id: number;
    token: string;
    nombre: string;
    email: string;
    role: string;
    puntos: number;
}

export const authService = {
    
    login: async (email: string, contrasena: string): Promise<Usuario> => {
        try {
            const response = await axios.post<AuthResponse>(`${API_URL}/authenticate`, {
                email: email,
                password: contrasena 
            });

            const data = response.data;

            if (data.token) {
                sessionStorage.setItem('jwt_token', data.token);
            }

            const usuarioLogueado: Usuario = {
                id: data.id,
                rut: '', 
                nombre: data.nombre,
                correo: data.email,
                contrasena: '', 
                esAdmin: data.role === 'ADMIN',
                puntos: data.puntos || 0
            };

            return usuarioLogueado;
        } catch (error) {
            console.error("Error conectando con el servidor:", error);
            throw error;
        }
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    register: async (nuevoUsuario: any) => {
        const payload = {
            nombre: nuevoUsuario.nombre,
            apellidos: nuevoUsuario.apellidos || '',
            rut: nuevoUsuario.rut || '', 
            email: nuevoUsuario.correo,
            password: nuevoUsuario.contrasena
        };

        const response = await axios.post(`${API_URL}/register`, payload);
        return response.data;
    },

    logout: () => {
        sessionStorage.removeItem('jwt_token');
        sessionStorage.removeItem('usuarioActual');
    }
};