import { useEffect, useCallback } from 'react';

interface ModalShortcutsOptions {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: () => void;
}

export function useModalShortcuts({ isOpen, onClose, onSubmit }: ModalShortcutsOptions) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;

      // 1. Закрытие / отмена по Escape
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      // 2. Подтверждение / сохранение по Enter
      if (e.key === 'Enter') {
        const target = e.target as HTMLElement | null;
        const tagName = target?.tagName?.toLowerCase();

        // В многострочных полях ввода textarea сабмитим только через Ctrl+Enter или Meta+Enter
        if (tagName === 'textarea') {
          if ((e.ctrlKey || e.metaKey) && onSubmit) {
            e.preventDefault();
            e.stopPropagation();
            onSubmit();
          }
          return;
        }

        // Если это поле ввода шагов подзадачи — отдаём Enter на добавление пункта
        if (target?.getAttribute('data-subtask-input') === 'true') {
          if ((e.ctrlKey || e.metaKey) && onSubmit) {
            e.preventDefault();
            e.stopPropagation();
            onSubmit();
          }
          return;
        }

        // Если фокус на кнопке "Отмена" — Enter нажимает отмену
        if (target?.getAttribute('data-cancel-btn') === 'true') {
          e.preventDefault();
          e.stopPropagation();
          onClose();
          return;
        }

        // Во всех остальных случаях (input заголовка, селекты, модалка подтверждения ConfirmModal)
        if (onSubmit) {
          e.preventDefault();
          e.stopPropagation();
          onSubmit();
        }
      }
    },
    [isOpen, onClose, onSubmit]
  );

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, handleKeyDown]);
}
