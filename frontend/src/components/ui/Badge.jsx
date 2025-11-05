import React from 'react';

const Badge = ({ type, children, className = '' }) => {
  const getStyles = () => {
    switch (type) {
      case 'success':
        return {
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          color: 'rgb(16, 185, 129)'
        };
      case 'warning':
        return {
          backgroundColor: 'rgba(245, 158, 11, 0.1)',
          color: 'rgb(245, 158, 11)'
        };
      case 'danger':
        return {
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          color: 'rgb(239, 68, 68)'
        };
      case 'info':
        return {
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          color: 'rgb(59, 130, 246)'
        };
      case 'purple':
        return {
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          color: 'rgb(139, 92, 246)'
        };
      case 'pink':
        return {
          backgroundColor: 'rgba(236, 72, 153, 0.1)',
          color: 'rgb(236, 72, 153)'
        };
      case 'secondary':
      default:
        return {
          backgroundColor: 'rgba(156, 163, 175, 0.1)',
          color: 'rgb(156, 163, 175)'
        };
    }
  };

  return (
    <span
      className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${className}`}
      style={getStyles()}
    >
      {children}
    </span>
  );
};

export default Badge;
