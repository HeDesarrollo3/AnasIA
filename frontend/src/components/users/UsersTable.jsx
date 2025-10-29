import React from 'react';
import { colors } from '../../config/colors';
import { Edit, Trash2, User } from 'lucide-react';

/**
 * Tabla de usuarios del sistema
 * Muestra la lista de usuarios con sus datos y acciones disponibles
 */
const UsersTable = ({ users, onEdit, onDelete }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Nunca';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const getRoleBadgeColor = (role) => {
    const roleColors = {
      'Administrador': {
        background: '#FFF3CD', // Amarillo pastel suave
        text: '#856404', // Amarillo oscuro/dorado
        border: '#FFE69C' // Amarillo medio
      },
      'Estándar': {
        background: '#E7F3FF', // Azul cielo muy claro
        text: '#004085', // Azul marino
        border: '#B8DAFF' // Azul claro
      },
    };
    return roleColors[role] || {
      background: '#F5F5F5',
      text: colors.text.secondary,
      border: '#E0E0E0'
    };
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 table-fixed">
        <thead style={{ backgroundColor: 'rgba(154, 38, 43, 0.1)' }}>
          <tr>
            <th 
              className="px-3 py-3 text-left text-sm font-semibold text-gray-700"
              style={{ width: '20%' }}
            >
              Usuario
            </th>
            <th 
              className="px-3 py-3 text-center text-sm font-semibold text-gray-700"
              style={{ width: '22%' }}
            >
              Email
            </th>
            <th 
              className="px-3 py-3 text-center text-sm font-semibold text-gray-700"
              style={{ width: '16%' }}
            >
              Cargo
            </th>
            <th 
              className="px-3 py-3 text-center text-sm font-semibold text-gray-700"
              style={{ width: '14%' }}
            >
              Rol
            </th>
            <th 
              className="px-3 py-3 text-center text-sm font-semibold text-gray-700"
              style={{ width: '18%' }}
            >
              Última sesión
            </th>
            <th 
              className="px-3 py-3 text-center text-sm font-semibold text-gray-700"
              style={{ width: '10%' }}
            >
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {users.map((user) => (
            <tr 
              key={user.id}
              className="hover:bg-gray-50 transition-colors"
            >
              <td className="px-3 py-3">
                <div className="text-sm font-medium truncate" style={{ color: colors.text.dark }}>
                  {user.fullName}
                </div>
                <div className="flex items-center gap-1 text-xs" style={{ color: colors.text.secondary }}>
                  <User size={12} style={{ color: colors.text.secondary }} />
                  <span className="truncate">{user.username}</span>
                </div>
              </td>
              <td className="px-3 py-3 text-center">
                <div className="text-sm truncate" style={{ color: colors.text.primary }}>
                  {user.email}
                </div>
              </td>
              <td className="px-3 py-3 text-center">
                <div className="text-sm break-words" style={{ color: colors.text.primary }}>
                  {user.position}
                </div>
              </td>
              <td className="px-3 py-3 text-center">
                <span 
                  className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border"
                  style={{ 
                    backgroundColor: getRoleBadgeColor(user.role).background,
                    color: getRoleBadgeColor(user.role).text,
                    borderColor: getRoleBadgeColor(user.role).border
                  }}
                >
                  {user.role === 'Administrador' ? 'Administrador' : 'Estándar'}
                </span>
              </td>
              <td className="px-3 py-3 text-center">
                <div className="text-xs" style={{ color: colors.text.secondary }}>
                  {formatDate(user.lastLogin)}
                </div>
              </td>
              <td className="px-3 py-3">
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => onEdit(user)}
                    className="p-2 rounded-md transition-colors hover:bg-blue-50"
                    style={{ color: '#004085' }}
                    title="Editar usuario"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => onDelete(user)}
                    className="p-2 rounded-md transition-colors hover:bg-red-50"
                    style={{ color: colors.state.error }}
                    title="Eliminar usuario"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {users.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No se encontraron usuarios</p>
        </div>
      )}
    </div>
  );
};

export default UsersTable;
