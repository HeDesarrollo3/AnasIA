import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import DashboardHeader from './DashboardHeader';
import DashboardSidebar from './DashboardSidebar';
import DashboardFooter from './DashboardFooter';
import { Icon } from '../Icons/icons';

const DashboardLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div 
      className="min-h-screen"
      style={{ 
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        backgroundColor: '#ececec'
      }}
    >
      {/* Header con logo */}
      <DashboardHeader />
      
      <div className="flex">
        {/* Sidebar */}
        <DashboardSidebar 
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
        />
        
        {/* Botón para mostrar sidebar cuando está oculto */}
        {sidebarCollapsed && (
          <button
            onClick={toggleSidebar}
            className="fixed left-5 top-5 z-50 bg-white rounded-full shadow-lg w-10 h-10 flex items-center justify-center transition-all duration-300 hover:bg-gray-100"
          >
            <Icon name="chevronRight" size="lg" className="text-gray-600" />
          </button>
        )}
        
        {/* Contenido principal */}
        <main 
          className="flex-1 dashboard-transition"
          style={{ marginLeft: sidebarCollapsed ? '0' : '280px' }}
        >
          <div className="p-8">
            <Outlet />
          </div>
          <DashboardFooter />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
