import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userService } from '../../services/user.service'; 
import type { Usuario } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const { usuarioActual } = useAuth();
  const { showNotification } = useNotification();

  useEffect(() => {
    cargarUsuarios();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cargarUsuarios = () => {
    setCargando(true);
    userService.getUsuarios()
      .then(data => {
        setUsuarios(data);
        setCargando(false);
      })
      .catch(err => {
        console.error("Error usuarios:", err);
        showNotification('Error al cargar usuarios.', 'error');
        setCargando(false);
      });
  };

  const handleEliminar = (id: number) => {
    if (id === usuarioActual?.id) {
      showNotification('No puedes eliminar tu propia cuenta.', 'error');
      return;
    }

    const usuarioAEliminar = usuarios.find(u => u.id === id);
    if (usuarioAEliminar?.esAdmin) {
        const totalAdmins = usuarios.filter(u => u.esAdmin).length;
        if (totalAdmins <= 1) {
            showNotification('No puedes eliminar al único Administrador del sistema.', 'error');
            return;
        }
    }

    if (window.confirm(`¿Eliminar usuario ID: ${id}?`)) {
      userService.deleteUsuario(id)
        .then(() => {
          showNotification('Usuario eliminado.', 'success');
          cargarUsuarios();
        })
        .catch(err => {
            console.error(err);
            showNotification('Error al eliminar.', 'error');
        });
    }
  };

  if (cargando) return <p className="p-4">Cargando usuarios...</p>;

  return (
    <div className="container-fluid">
      <header className="d-flex justify-content-between align-items-center pb-3 mb-4 border-bottom">
        <h1 className="h2 texto-secundario">Gestión de Usuarios</h1>
        <Link to="/admin/usuarios/nuevo" className="btn btn-primario">
          <i className="bi bi-person-plus-fill me-2"></i> Nuevo Usuario
        </Link>
      </header>

      <div className="table-responsive">
        <table className="table table-hover shadow-sm">
          <thead className="bg-light">
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>RUT</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map(usuario => (
              <tr key={usuario.id}>
                <td>{usuario.id}</td>
                <td>{usuario.nombre} {usuario.apellidos}</td>
                <td>{usuario.rut}</td>
                <td>{usuario.correo}</td>
                <td>
                    {usuario.esAdmin ? <span className="badge bg-danger">Admin</span> : 
                     usuario.esVendedor ? <span className="badge bg-warning text-dark">Vendedor</span> :
                     <span className="badge bg-primary">Cliente</span>}
                </td>
                <td>
                  <Link to={`/admin/usuarios/editar/${usuario.id}`} className="btn btn-sm btn-warning me-2">
                    <i className="bi bi-pencil"></i>
                  </Link>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleEliminar(usuario.id!)}
                    disabled={usuario.correo === 'admin@huertohogar.cl'}
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}