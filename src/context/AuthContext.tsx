import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { Usuario } from '../types';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';
import { useNotification } from './NotificationContext';
import axios from 'axios';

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

  const authChannelRef = useRef<BroadcastChannel | null>(null);

  const limpiarSesionLocal = useCallback(() => {
    sessionStorage.removeItem('jwt_token');
    sessionStorage.removeItem('usuarioActual');
    setUsuarioActual(null);
  }, []);

  const guardarSesionLocal = useCallback((usuario: Usuario, token: string) => {
    sessionStorage.setItem('jwt_token', token);
    sessionStorage.setItem('usuarioActual', JSON.stringify(usuario));
    setUsuarioActual(prev => JSON.stringify(prev) !== JSON.stringify(usuario) ? usuario : prev);
  }, []);

  const logout = useCallback(() => {
    authService.logout(); 
    limpiarSesionLocal();
    
    if (authChannelRef.current) {
        authChannelRef.current.postMessage({ type: 'LOGOUT_SYNC' });
    }

    showNotification('Sesión cerrada.', 'info');
    navigate('/');
  }, [limpiarSesionLocal, navigate, showNotification]);

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          const token = sessionStorage.getItem('jwt_token');
          if (token) {
             console.warn("Sesión inválida detectada por servidor. Cerrando sesión...");
             logout();
          }
        }
        return Promise.reject(error);
      }
    );
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [logout]);

  useEffect(() => {
    let isMounted = true;

    const validarUsuarioEnNavegacion = async () => {
        const token = sessionStorage.getItem('jwt_token');
        const usuarioGuardado = sessionStorage.getItem('usuarioActual');

        if (!token || !usuarioGuardado) {
            if (isMounted) {
                setUsuarioActual(null);
                setLoadingAuth(false);
            }
            return;
        }

        try {
            const usuarioParseado = JSON.parse(usuarioGuardado);
            
            if (isMounted && !usuarioActual) {
                setUsuarioActual(usuarioParseado);
            }

            if (usuarioParseado.id) {
                const usuarioFresco = await userService.getUsuarioById(usuarioParseado.id);
                if (isMounted) {
                    guardarSesionLocal(usuarioFresco, token);
                }
            }
        } catch (error) {
            console.error("Error validando sesión en navegación:", error);
        } finally {
            if (isMounted) setLoadingAuth(false);
        }
    };

    validarUsuarioEnNavegacion();

    return () => { isMounted = false; };
  }, [location.pathname, guardarSesionLocal]); 

  useEffect(() => {
    authChannelRef.current = new BroadcastChannel('auth_sync_channel');

    const handleMessage = (event: MessageEvent) => {
      const { type, payload } = event.data;

      if (type === 'REQUEST_SESSION') {
        const myToken = sessionStorage.getItem('jwt_token');
        const myUser = sessionStorage.getItem('usuarioActual');
        if (myToken && myUser && authChannelRef.current) {
          authChannelRef.current.postMessage({
            type: 'SHARE_SESSION',
            payload: { token: myToken, user: JSON.parse(myUser) }
          });
        }
      }

      if (type === 'SHARE_SESSION') {
        if (!sessionStorage.getItem('jwt_token')) {
            console.log("Sincronizando sesión...");
            guardarSesionLocal(payload.user, payload.token);
            setLoadingAuth(false);
        }
      }

      if (type === 'LOGOUT_SYNC') {
        if (sessionStorage.getItem('jwt_token')) {
            limpiarSesionLocal();
            navigate('/ingreso');
        }
      }

      if (type === 'LOGIN_SYNC') {
        guardarSesionLocal(payload.user, payload.token);
        if (window.location.pathname === '/ingreso' || window.location.pathname === '/') {
             navigate(payload.user.esAdmin ? '/admin' : '/perfil');
        }
      }
    };

    authChannelRef.current.onmessage = handleMessage;

    if (!sessionStorage.getItem('jwt_token')) {
        authChannelRef.current.postMessage({ type: 'REQUEST_SESSION' });
    }

    return () => {
      if (authChannelRef.current) {
        authChannelRef.current.close();
      }
    };
  }, [guardarSesionLocal, limpiarSesionLocal, navigate]);


  const recargarUsuario = async () => {
    if (!usuarioActual?.id) return;
    try {
        const usuarioFresco = await userService.getUsuarioById(usuarioActual.id);
        const token = sessionStorage.getItem('jwt_token') || '';
        guardarSesionLocal(usuarioFresco, token);
    } catch (error) {
        console.error("Error al recargar usuario:", error);
    }
  };

  const login = async (correo: string, contrasena: string) => {
    try {
      const usuario = await authService.login(correo, contrasena);
      const token = sessionStorage.getItem('jwt_token') || '';
      
      guardarSesionLocal(usuario, token);
      
      if (authChannelRef.current) {
          authChannelRef.current.postMessage({
            type: 'LOGIN_SYNC',
            payload: { user: usuario, token }
          });
      }
      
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