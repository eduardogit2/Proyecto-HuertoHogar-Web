import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { Usuario } from '../types';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';
import { useNotification } from './NotificationContext';

interface AuthContextType {
  usuarioActual: Usuario | null;
  loadingAuth: boolean;
  login: (correo: string, contrasena: string) => Promise<void>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register: (usuario: any) => Promise<void>;
  logout: () => void;
  updateUser: (usuario: Usuario) => Promise<void>;
  recargarUsuario: () => Promise<void>;
  esAdmin: boolean;
  esVendedor: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { showNotification } = useNotification();

  const authChannel = new BroadcastChannel('auth_sync_channel');

  const limpiarSesionLocal = useCallback(() => {
    sessionStorage.removeItem('jwt_token');
    sessionStorage.removeItem('usuarioActual');
    setUsuarioActual(null);
  }, []);

  const guardarSesionLocal = useCallback((usuario: Usuario, token: string) => {
    sessionStorage.setItem('jwt_token', token);
    sessionStorage.setItem('usuarioActual', JSON.stringify(usuario));
    setUsuarioActual(usuario);
  }, []);

  useEffect(() => {
    const iniciarValidacion = async () => {
      const token = sessionStorage.getItem('jwt_token');
      const usuarioGuardado = sessionStorage.getItem('usuarioActual');

      if (token && usuarioGuardado) {
        try {
          const usuarioParseado = JSON.parse(usuarioGuardado);
          setUsuarioActual(usuarioParseado);

          if (usuarioParseado.id) {
            const usuarioFresco = await userService.getUsuarioById(usuarioParseado.id);
            guardarSesionLocal(usuarioFresco, token);
          }
          setLoadingAuth(false);
        } catch (error) {
          console.error("Sesión local inválida:", error);
          limpiarSesionLocal();
          setLoadingAuth(false);
        }
      } else {
        authChannel.postMessage({ type: 'REQUEST_SESSION' });
        
        setTimeout(() => {
            setLoadingAuth((prev) => {
                if (prev) return false; 
                return prev;
            });
        }, 300);
      }
    };

    iniciarValidacion();

    authChannel.onmessage = (event) => {
      const { type, payload } = event.data;

      if (type === 'REQUEST_SESSION') {
        const myToken = sessionStorage.getItem('jwt_token');
        const myUser = sessionStorage.getItem('usuarioActual');
        if (myToken && myUser) {
          authChannel.postMessage({
            type: 'SHARE_SESSION',
            payload: { token: myToken, user: JSON.parse(myUser) }
          });
        }
      }

      if (type === 'SHARE_SESSION' && !usuarioActual) {
        console.log("Sincronizando sesión desde otra pestaña...");
        guardarSesionLocal(payload.user, payload.token);
        setLoadingAuth(false);
      }

      if (type === 'LOGOUT_SYNC') {
        limpiarSesionLocal();
        navigate('/ingreso');
      }

      if (type === 'LOGIN_SYNC') {
        guardarSesionLocal(payload.user, payload.token);
        if (location.pathname === '/ingreso' || location.pathname === '/') {
             navigate(payload.user.esAdmin ? '/admin' : '/perfil');
        }
      }
    };

    return () => {
      authChannel.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  const recargarUsuario = async () => {
    if (!usuarioActual?.id) return;
    try {
        const usuarioFresco = await userService.getUsuarioById(usuarioActual.id);
        const token = sessionStorage.getItem('jwt_token') || '';
        guardarSesionLocal(usuarioFresco, token);
    } catch (error) {
        console.error("Error al recargar usuario:", error);
        logout(); 
    }
  };

  const login = async (correo: string, contrasena: string) => {
    try {
      const usuario = await authService.login(correo, contrasena);
      const token = sessionStorage.getItem('jwt_token') || '';
      
      guardarSesionLocal(usuario, token);
      
      authChannel.postMessage({
        type: 'LOGIN_SYNC',
        payload: { user: usuario, token }
      });
      
      showNotification(`¡Bienvenido, ${usuario.nombre}!`, 'success');
      
      if (usuario.esAdmin || usuario.esVendedor) {
        navigate('/admin');
      } else {
        navigate('/perfil');
      }
    } catch (error) {
      showNotification('Credenciales incorrectas o error de servidor.', 'error');
      throw error;
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const register = async (nuevoUsuario: any) => {
    try {
        await authService.register(nuevoUsuario);
        showNotification('¡Cuenta creada! Inicia sesión.', 'success');
        navigate('/ingreso');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
        showNotification('Error al registrar.', 'error');
    }
  };

  const logout = () => {
    authService.logout(); 
    limpiarSesionLocal();
    
    authChannel.postMessage({ type: 'LOGOUT_SYNC' });

    showNotification('Sesión cerrada.', 'info');
    navigate('/');
  };

  const updateUser = async (usuarioActualizado: Usuario) => {
    try {
        const usuarioGuardado = await userService.updateUsuario(usuarioActualizado);
        const token = sessionStorage.getItem('jwt_token') || '';
        guardarSesionLocal(usuarioGuardado, token);
        showNotification('Perfil actualizado correctamente.', 'success');
    } catch (error) {
        console.error("Error al actualizar usuario:", error);
        showNotification('No se pudo actualizar el perfil.', 'error');
        throw error;
    }
  };

  const value = {
    usuarioActual,
    loadingAuth,
    login,
    register,
    logout,
    updateUser,
    recargarUsuario,
    esAdmin: usuarioActual?.esAdmin || false,
    esVendedor: usuarioActual?.esVendedor || false
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}