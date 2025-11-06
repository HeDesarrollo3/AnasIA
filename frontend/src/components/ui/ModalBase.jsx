import React from 'react';
import { colors } from '../../config/colors';
import { X } from 'lucide-react';

/**
 * Componente Modal base con diseño moderno y elegante
 * Reutilizable para todos los modales de la aplicación
 */
const ModalBase = ({ 
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  children,
  footer,
  maxWidth = 'max-w-3xl',
  showCloseButton = true,
  closeOnOverlayClick = true,
}) => {
  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleOverlayClick}
    >
      <div 
        className={`bg-white rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[90vh] overflow-hidden flex flex-col`}
        style={{ 
          animation: 'fadeIn 0.2s ease-out',
        }}
      >
        {/* Header */}
        {(title || Icon) && (
          <div 
            className="relative px-8 py-6 border-b flex-shrink-0"
            style={{
              background: `linear-gradient(135deg, ${colors.primary.red}08 0%, ${colors.primary.redLight}05 100%)`,
              borderColor: colors.border.light
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                {Icon && (
                  <div 
                    className="p-3 rounded-xl flex-shrink-0"
                    style={{ 
                      backgroundColor: `${colors.primary.red}15`,
                    }}
                  >
                    <Icon size={28} style={{ color: colors.primary.red }} />
                  </div>
                )}
                <div>
                  {title && (
                    <h2 
                      className="text-2xl font-semibold mb-1"
                      style={{ color: colors.text.dark }}
                    >
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p 
                      className="text-sm"
                      style={{ color: colors.text.secondary }}
                    >
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors flex-shrink-0"
                  style={{ color: colors.text.secondary }}
                  aria-label="Cerrar modal"
                >
                  <X size={24} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="overflow-y-auto flex-1 min-h-0">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div 
            className="px-8 py-5 border-t flex-shrink-0"
            style={{ 
              backgroundColor: colors.background.lightGray,
              borderColor: colors.border.light 
            }}
          >
            {footer}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default ModalBase;
