import React from 'react';
import { colors } from '../../config/colors';
import Button from '../ui/Button';
import ModalBase from '../ui/ModalBase';
import { AlertTriangle } from 'lucide-react';

/**
 * Modal de confirmación para eliminar usuario
 * Usa el diseño base reutilizable
 */
const DeleteConfirmModal = ({ isOpen, onClose, user, onConfirm }) => {
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm(user.id);
      onClose();
    } catch (error) {
      // El error ya se maneja en el componente padre
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <ModalBase
      isOpen={isOpen}
      onClose={onClose}
      icon={AlertTriangle}
      title="¿Desactivar Usuario?"
      subtitle="El usuario no podrá acceder al sistema"
      maxWidth="max-w-md"
      footer={
        <div className="flex gap-3">
          <Button
            variant="secondary"
            width="full"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancelar
          </Button>
          <Button
            variant="primary"
            width="full"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? 'Desactivando...' : 'Desactivar Usuario'}
          </Button>
        </div>
      }
    >
      <div className="px-8 py-6 text-center">
        <p 
          className="text-sm mb-2"
          style={{ color: colors.text.primary }}
        >
          Estás a punto de desactivar a:
        </p>
        
        <p 
          className="text-lg font-semibold mb-4"
          style={{ color: colors.primary.red }}
        >
          {user.fullName}
        </p>
        
        <p 
          className="text-sm"
          style={{ color: colors.text.secondary }}
        >
          El usuario perderá acceso al sistema inmediatamente. Sus registros se conservarán pero no podrá iniciar sesión.
        </p>
      </div>
    </ModalBase>
  );
};

export default DeleteConfirmModal;
