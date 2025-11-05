import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { colors } from '../../config/colors';
import { Icon } from '../Icons/icons';
import useAuth from '../../hooks/useAuth';

const DashboardSidebar = ({ collapsed, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, cerrarSesion } = useAuth();

  const allMenuItems = [
    {
      id: 'inicio',
      label: 'Inicio',
      path: '/dashboard/inicio',
      icon: <Icon name="home" size="md" className="text-gray-600" />,
      allowedRoles: ['ADMIN', 'ESTANDAR'] // Visible para todos
    },
    {
      id: 'anas',
      label: "ANA's",
      path: '/dashboard/anas',
      icon: <Icon name="ana" size="md" className="text-gray-600" />,
      allowedRoles: ['ADMIN', 'ESTANDAR'] // Visible para todos
    },
    {
      id: 'reportes',
      label: 'Reportes',
      path: '/dashboard/reportes',
      icon: <Icon name="reportes" size="md" className="text-gray-600" />,
      allowedRoles: ['ADMIN', 'ESTANDAR'] // Visible para todos
    },
    {
      id: 'trazabilidad',
      label: 'Trazabilidad',
      path: '/dashboard/trazabilidad',
      icon: <Icon name="trazabilidad" size="md" className="text-gray-600" />,
      allowedRoles: ['ADMIN'] // Solo visible para admin
    },
    {
      id: 'analisis',
      label: 'Dashboard de Análisis',
      path: '/dashboard/analisis',
      icon: <Icon name="reportes" size="md" className="text-gray-600" />,
      allowedRoles: ['ADMIN'] // Solo visible para admin
    },
    {
      id: 'gestion-usuarios',
      label: 'Gestión de Usuarios',
      path: '/dashboard/gestion-usuarios',
      icon: <Icon name="usuarios" size="md" className="text-gray-600" />,
      allowedRoles: ['ADMIN'] // Solo visible para admin
    }
  ];

  // Filtrar menú según el rol del usuario
  const menuItems = allMenuItems.filter(item => {
    const userRole = usuario?.role;
    return item.allowedRoles.includes(userRole);
  });

  const handleLogout = async () => {
    try {
      await cerrarSesion();
      navigate('/login');
    } catch (error) {
      navigate('/login');
    }
  };

  const handleMenuClick = (path) => {
    navigate(path);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      <div 
        className={`fixed left-0 top-0 h-screen bg-white shadow-lg sidebar-transition z-40 ${
          collapsed ? 'w-0 overflow-hidden' : 'w-70'
        }`}
        style={{ 
          width: collapsed ? '0' : '280px',
          transform: collapsed ? 'translateX(-100%)' : 'translateX(0)',
          boxShadow: '2px 0 10px rgba(0,0,0,0.1)'
        }}
      >
        <div className="p-4">
          {/* Usuario */}
          <div className="flex items-center justify-between mb-4 mt-4">
            <div className="flex items-center">
              <div 
                className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center"
                style={{ color: colors.primary.red }}
              >
                <Icon name="user" size="lg" />
              </div>
              <div className="ml-3">
                <h1 className="text-sm font-semibold text-gray-800 text-left">
                  {(() => {
                    // Construir nombre completo con todos los campos disponibles
                    const nombres = [
                      usuario?.first_name,
                      usuario?.middle_name,
                      usuario?.last_name,
                      usuario?.second_last_name
                    ].filter(Boolean); // Filtrar valores vacíos o null
                    
                    // Si hay nombres, mostrarlos, si no, usar username como fallback
                    return nombres.length > 0 ? nombres.join(' ') : (usuario?.username || 'Usuario');
                  })()}
                </h1>
                <p className="text-xs text-gray-500 text-left">
                  {usuario?.email || 'email@empresa.com'}
                </p>
              </div>
            </div>
            <button 
              onClick={onToggle}
              className="p-2 rounded-md hover:bg-gray-100"
            >
              <Icon name="chevronLeft" size="lg" className="text-gray-600" />
            </button>
          </div>
          
          {/* Línea divisora roja */}
          <div 
            className="h-px my-4"
            style={{ backgroundColor: colors.primary.red }}
          ></div>
          
          {/* Menú */}
          <div className="mt-4">
            {menuItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleMenuClick(item.path)}
                className={`p-3 rounded-lg flex items-center mb-2 cursor-pointer menu-item-transition ${
                  isActive(item.path)
                    ? 'bg-red-50 border-l-4 active'
                    : 'hover:bg-red-50'
                }`}
                style={{
                  backgroundColor: isActive(item.path) ? 'rgba(154, 38, 43, 0.1)' : undefined,
                  borderLeftColor: isActive(item.path) ? colors.primary.red : undefined,
                }}
              >
                {item.icon}
                <span 
                  className={`ml-3 ${
                    isActive(item.path) ? 'font-semibold' : ''
                  }`}
                  style={{
                    color: isActive(item.path) ? '#7e1f23' : '#6b7280'
                  }}
                >
                  {item.label}
                </span>
              </div>
            ))}
            
            {/* Cerrar Sesión */}
            <div
              onClick={handleLogout}
              className="p-3 rounded-lg flex items-center cursor-pointer menu-item-transition hover:bg-red-50 absolute bottom-4 left-4 right-4"
            >
              <Icon name="logout" size="md" className="text-gray-600" />
              <span className="ml-3 text-gray-600">Cerrar Sesión</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardSidebar;
