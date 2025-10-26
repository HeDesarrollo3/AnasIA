import React, { useState } from 'react';
import { colors } from '../../config/colors';
import Button from '../../components/ui/Button';
import InputField from '../../components/ui/InputField';
import UsersTable from '../../components/settings/UsersTable';
import UserFormModal from '../../components/settings/UserFormModal';
import DeleteConfirmModal from '../../components/settings/DeleteConfirmModal';
import useNotificaciones from '../../hooks/useNotificaciones';
import { UserPlus, Search } from 'lucide-react';

/**
 * Página de Configuración y Gestión de Usuarios
 * Permite a los administradores gestionar los usuarios del sistema
 */
const DashboardSettings = () => {
  const { mostrarExito, mostrarInfo, mostrarError } = useNotificaciones();

  // Estado de usuarios (datos de prueba)
  const [users, setUsers] = useState([
    {
      id: 1,
      fullName: 'Dr. Carlos Martínez',
      username: 'cmartinez',
      email: 'carlos.martinez@hospital.com',
      position: 'Médico Internista',
      professionalCard: 'MP-12345',
      role: 'Administrador',
      status: 'Activo',
      joinDate: '15/10/2025 08:00',
      lastLogin: '2025-10-24T14:30:00',
    },
    {
      id: 2,
      fullName: 'María Elena Rodríguez',
      username: 'mrodriguez',
      email: 'maria.rodriguez@hospital.com',
      position: 'Técnico de Laboratorio',
      professionalCard: 'TL-67890',
      role: 'Estándar',
      status: 'Activo',
      joinDate: '18/10/2025 10:30',
      lastLogin: '2025-10-24T09:15:00',
    },
    {
      id: 3,
      fullName: 'Ana Patricia Gómez',
      username: 'agomez',
      email: 'ana.gomez@hospital.com',
      position: 'Auxiliar de Enfermería',
      professionalCard: 'AE-54321',
      role: 'Estándar',
      status: 'Activo',
      joinDate: '20/10/2025 14:15',
      lastLogin: '2025-10-23T16:45:00',
    },
  ]);

  // Estado de filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Estado de modales
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Filtrar usuarios según búsqueda y filtros
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.position.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = !roleFilter || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // Handlers de acciones
  const handleCreateUser = () => {
    setSelectedUser(null);
    setIsUserModalOpen(true);
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setIsUserModalOpen(true);
  };

  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleSaveUser = (userData) => {
    if (userData.id) {
      // Editar usuario existente - mantener campos que no se editan
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.id === userData.id
            ? { 
                ...user, 
                ...userData, 
                lastLogin: user.lastLogin,
                joinDate: user.joinDate 
              }
            : user
        )
      );
      mostrarExito('Usuario actualizado exitosamente');
    } else {
      // Crear nuevo usuario
      const newUser = {
        ...userData,
        id: Math.max(...users.map(u => u.id), 0) + 1,
        lastLogin: null,
        status: 'Activo',
      };
      setUsers(prevUsers => [...prevUsers, newUser]);
      mostrarExito('Usuario creado exitosamente');
    }
  };

  const handleConfirmDelete = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
    mostrarExito('Usuario eliminado exitosamente');
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setRoleFilter('');
    mostrarInfo('Filtros limpiados');
  };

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
            <div className="md:col-span-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar por nombre, usuario, email o cargo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 pl-10 border rounded-lg focus:outline-none focus:ring-2 transition-all"
                  style={{ 
                    borderColor: colors.border.medium,
                    color: colors.text.primary
                  }}
                />
                <Search 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2"
                  size={18}
                  style={{ color: colors.text.secondary }}
                />
              </div>
            </div>

            {/* Filtro por Rol */}
            <div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all"
                style={{ 
                  borderColor: colors.border.medium,
                  color: colors.text.primary
                }}
              >
                <option value="">Todos los roles</option>
                <option value="Administrador">Administrador</option>
                <option value="Estándar">Estándar</option>
              </select>
            </div>
          </div>

          {/* Acciones */}
          <div className="flex justify-between items-center mt-4 pt-4 border-t" style={{ borderColor: colors.border.light }}>
            <div className="text-sm" style={{ color: colors.text.secondary }}>
              Mostrando {filteredUsers.length} de {users.length} usuarios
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

export default DashboardSettings;

