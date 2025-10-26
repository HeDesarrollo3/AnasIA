import React from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';
import { AlertTriangle } from 'lucide-react';

/**
 * Modal de confirmación para eliminar usuario
 */
const DeleteConfirmModal = ({ isOpen, onClose, user, onConfirm }) => {
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Icono de advertencia */}
        <div className="p-6 text-center">
          <div 
            className="mx-auto flex items-center justify-center h-16 w-16 rounded-full mb-4"
            style={{ backgroundColor: colors.background.gray }}
          >
            <AlertTriangle 
              size={32} 
              style={{ color: colors.state.warning }}
            />
          </div>
          
          <h3 
            className="text-lg font-bold mb-2"
            style={{ color: colors.text.dark }}
          >
            ¿Eliminar Usuario?
          </h3>
          
          <p 
            className="text-sm mb-1"
            style={{ color: colors.text.primary }}
          >
            Estás a punto de eliminar a:
          </p>
          
          <p 
            className="text-base font-semibold mb-4"
            style={{ color: colors.primary.red }}
          >
            {user.fullName}
          </p>
          
          <p 
            className="text-sm"
            style={{ color: colors.text.secondary }}
          >
            Esta acción no se puede deshacer. El usuario perderá acceso al sistema inmediatamente.
          </p>
        </div>

        {/* Botones */}
        <div 
          className="flex gap-3 px-6 py-4 bg-gray-50 rounded-b-lg"
        >
          <Button
            variant="secondary"
            width="full"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            variant="primary"
            width="full"
            onClick={() => {
              onConfirm(user.id);
              onClose();
            }}
            className="bg-red-600 hover:bg-red-700"
          >
            Eliminar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
