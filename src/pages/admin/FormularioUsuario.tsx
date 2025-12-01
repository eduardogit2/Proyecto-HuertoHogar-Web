import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { userService } from '../../services/user.service';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext'; 
import type { Usuario } from '../../types';

export default function FormularioUsuario() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const { usuarioActual, recargarUsuario } = useAuth(); 
  
  const esModoEdicion = Boolean(id);
  const [cargando, setCargando] = useState(esModoEdicion);
  
  const [eraAdminOriginalmente, setEraAdminOriginalmente] = useState(false);

  const [usuario, setUsuario] = useState<Usuario>({
    rut: '',
    nombre: '',
    apellidos: '',
    correo: '',
    contrasena: '',
    esAdmin: false, 
    esVendedor: false
  });

  useEffect(() => {
    if (esModoEdicion && id) {
      userService.getUsuarioById(Number(id))
        .then(datos => {
          setUsuario(datos);
          setEraAdminOriginalmente(datos.esAdmin);
          setCargando(false);
        })
        .catch(() => {
          showNotification('Error al cargar usuario', 'error');
          navigate('/admin/usuarios');
        });
    }
  }, [id, esModoEdicion, navigate, showNotification]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUsuario(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const valor = e.target.value; 
    setUsuario(prev => ({
        ...prev,
        esAdmin: valor === 'ADMIN' 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (esModoEdicion) {
        if (eraAdminOriginalmente && !usuario.esAdmin) {
            const todosLosUsuarios = await userService.getUsuarios();
            const totalAdmins = todosLosUsuarios.filter(u => u.esAdmin).length;
            
            if (totalAdmins <= 1) {
                showNotification('Error: No puedes dejar el sistema sin administradores.', 'error');
                setUsuario(prev => ({ ...prev, esAdmin: true }));
                return;
            }
        }

        await userService.updateUsuario(usuario);
        showNotification('Usuario actualizado correctamente', 'success');
        
        if (usuarioActual?.id === Number(id)) {
            await recargarUsuario(); 
        }

      } else {
        showNotification('Función de crear no disponible aquí', 'info');
      }
      navigate('/admin/usuarios');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      showNotification('Error al guardar cambios', 'error');
    }
  };

  if (cargando) return <div className="p-5 text-center">Cargando...</div>;

  return (
    <div className="container-fluid">
      <header className="pb-3 mb-4 border-bottom">
        <h2 className="texto-secundario">{esModoEdicion ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
      </header>

      <div className="card shadow-sm p-4" style={{ maxWidth: '800px' }}>
        <form onSubmit={handleSubmit}>
          <div className="row mb-3">
            <div className="col-md-6">
              <label className="form-label">Nombre</label>
              <input type="text" className="form-control" name="nombre" value={usuario.nombre} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Apellidos</label>
              <input type="text" className="form-control" name="apellidos" value={usuario.apellidos || ''} onChange={handleChange} />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">RUT</label>
            <input type="text" className="form-control" name="rut" value={usuario.rut} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Correo</label>
            <input type="email" className="form-control" name="correo" value={usuario.correo} onChange={handleChange} required disabled={esModoEdicion} />
          </div>

          <div className="mb-3">
            <label className="form-label">Contraseña {esModoEdicion && '(Dejar en blanco para mantener)'}</label>
            <input type="password" className="form-control" name="contrasena" value={usuario.contrasena} onChange={handleChange} placeholder={esModoEdicion ? "Nueva contraseña" : "Obligatoria"} required={!esModoEdicion} />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Rol del Usuario</label>
            <select 
              className="form-select" 
              value={usuario.esAdmin ? 'ADMIN' : 'CLIENTE'}
              onChange={handleRoleChange}
            >
              <option value="CLIENTE">Cliente (Usuario Normal)</option>
              <option value="ADMIN">Administrador (Acceso Total)</option>
            </select>
            {eraAdminOriginalmente && !usuario.esAdmin && (
                <div className="form-text text-danger">
                    Estás a punto de quitarle los permisos de administrador a este usuario.
                </div>
            )}
          </div>

          <div className="d-flex justify-content-end gap-2">
            <Link to="/admin/usuarios" className="btn btn-secondary">Cancelar</Link>
            <button type="submit" className="btn btn-primario">Guardar Usuario</button>
          </div>
        </form>
      </div>
    </div>
  );
}