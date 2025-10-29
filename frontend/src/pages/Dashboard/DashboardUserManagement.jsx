import React, { useState, useEffect, useMemo } from 'react';
import { colors } from '../../config/colors';
import Button from '../../components/ui/Button';
import SearchInput from '../../components/ui/SearchInput';
import SearchSelect from '../../components/ui/SearchSelect';
import UsersTable from '../../components/users/UsersTable';
import UserFormModal from '../../components/users/UserFormModal';
import DeleteConfirmModal from '../../components/users/DeleteConfirmModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import useNotificaciones from '../../hooks/useNotificaciones';
import { UserPlus } from 'lucide-react';
import usersService from '../../services/api/usersService';
import { 
  roleBackendToFrontend, 
  statusBackendToFrontend 
} from '../../services/utils/userValidators';
import { formatearFecha } from '../../services/utils/dateUtils';

/**
 * Página de Gestión de Usuarios
 * Permite a los administradores gestionar los usuarios del sistema
 */
const DashboardUserManagement = () => {
  const { mostrarExito, mostrarInfo, mostrarError } = useNotificaciones();

  // Estado de usuarios
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalUsers, setTotalUsers] = useState(0);

  // Estado de filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Estado de modales
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingModal, setLoadingModal] = useState(false);

  // Cargar usuarios al montar el componente
  useEffect(() => {
    cargarUsuarios();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Carga la lista de usuarios desde la API
   */
  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await usersService.listarUsuarios(1, 100);
      
      // Transformar datos del backend al formato del frontend
      const usuariosTransformados = response.data.map(user => ({
        id: user.userId,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        position: user.position,
        professionalCard: user.professionalCard || 'N/A',
        role: roleBackendToFrontend(user.role),
        status: 'Activo',
        joinDate: formatearFecha(user.dateJoined),
        lastLogin: user.lastLogin || null,
      }));
      
      setUsers(usuariosTransformados);
      setTotalUsers(response.total || usuariosTransformados.length);
    } catch (error) {
      mostrarError(error.message || 'Error al cargar los usuarios');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar usuarios usando useMemo para evitar re-renders innecesarios
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      // Filtro de búsqueda
      const searchLower = searchTerm.toLowerCase().trim();
      const matchesSearch = searchLower === '' || 
        user.fullName?.toLowerCase().includes(searchLower) ||
        user.username?.toLowerCase().includes(searchLower) ||
        user.email?.toLowerCase().includes(searchLower) ||
        user.position?.toLowerCase().includes(searchLower);
      
      // Filtro de rol
      const matchesRole = !roleFilter || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  // Handlers de acciones
  const handleCreateUser = () => {
    setSelectedUser(null);
    setIsUserModalOpen(true);
  };

  const handleEditUser = async (user) => {
    try {
      setLoadingModal(true);
      // Obtener datos completos del usuario desde la API
      const usuarioCompleto = await usersService.obtenerUsuario(user.id);
      
      // Transformar al formato del frontend
      const usuarioTransformado = {
        id: usuarioCompleto.userId,
        fullName: usuarioCompleto.fullName,
        username: usuarioCompleto.username,
        email: usuarioCompleto.email,
        position: usuarioCompleto.position,
        professionalCard: usuarioCompleto.professionalCard || '',
        role: roleBackendToFrontend(usuarioCompleto.role),
        status: statusBackendToFrontend(usuarioCompleto.isActive),
        joinDate: formatearFecha(usuarioCompleto.dateJoined),
      };
      
      setSelectedUser(usuarioTransformado);
      setIsUserModalOpen(true);
    } catch (error) {
      mostrarError(error.message || 'Error al cargar los datos del usuario');
    } finally {
      setLoadingModal(false);
    }
  };

  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleSaveUser = async (userData) => {
    // Este handler será llamado desde el modal con los datos ya validados y transformados
    try {
      if (userData.id) {
        // Actualizar usuario existente
        await cargarUsuarios();
        mostrarExito('Usuario actualizado exitosamente');
      } else {
        // Crear nuevo usuario
        await cargarUsuarios();
        mostrarExito('Usuario creado exitosamente');
      }
    } catch (error) {
      // El error ya fue manejado en el modal
    }
  };

  const handleConfirmDelete = async (userId) => {
    try {
      await usersService.eliminarUsuario(userId);
      await cargarUsuarios();
      mostrarExito('Usuario desactivado exitosamente');
    } catch (error) {
      mostrarError(error.message || 'Error al eliminar el usuario');
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setRoleFilter('');
    mostrarInfo('Filtros limpiados');
  };

  // Mostrar loading mientras carga
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <LoadingSpinner size="lg" type="circle" color="primary" />
        <p className="mt-4 text-gray-600">Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 
          className="text-2xl font-bold"
          style={{ color: colors.primary.red }}
        >
          Gestión de Usuarios
        </h1>
        <p className="text-gray-600 mt-2">
          Administre los usuarios del sistema y sus permisos
        </p>
      </div>

      {/* Contenedor de Filtros y Tabla */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        {/* Filtros y Búsqueda */}
        <div className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Búsqueda */}
            <SearchInput
              id="searchTerm"
              name="searchTerm"
              label="Buscar"
              placeholder="Buscar por nombre, usuario, email o cargo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="md:col-span-2"
            />

            {/* Filtro por Rol */}
            <SearchSelect
              id="roleFilter"
              name="roleFilter"
              label="Filtrar por Rol"
              placeholder="Todos los roles"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={['Administrador', 'Estándar']}
            />
          </div>

          {/* Acciones */}
          <div className="flex justify-between items-center mt-4 pt-4 border-t" style={{ borderColor: colors.border.light }}>
            <div className="text-sm" style={{ color: colors.text.secondary }}>
              Mostrando {filteredUsers.length} de {totalUsers} usuarios
            </div>
            
            <div className="flex gap-3">
              {(searchTerm || roleFilter) && (
                <Button
                  variant="secondary"
                  size="medium"
                  onClick={handleClearFilters}
                >
                  Limpiar Filtros
                </Button>
              )}
              
              <Button
                variant="primary"
                size="medium"
                onClick={handleCreateUser}
              >
                <UserPlus size={18} className="mr-2" />
                Nuevo Usuario
              </Button>
            </div>
          </div>
        </div>

        {/* Tabla de Usuarios */}
        <UsersTable
          users={filteredUsers}
          onEdit={handleEditUser}
          onDelete={handleDeleteUser}
        />
      </div>

      {/* Modales */}
      <UserFormModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        user={selectedUser}
        onSave={handleSaveUser}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        user={selectedUser}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default DashboardUserManagement;

