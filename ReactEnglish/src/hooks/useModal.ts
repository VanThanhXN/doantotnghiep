import { useState, useCallback } from "react";

interface UseModalReturn {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

/**
 * Hook để quản lý trạng thái đóng/mở của một modal
 * @returns {UseModalReturn} Object chứa isOpen, open, close, toggle
 */
export const useModal = (initialState: boolean = false): UseModalReturn => {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return { isOpen, open, close, toggle };
};

/**
 * Hook để quản lý nhiều modals cùng lúc
 * @param modalNames Array các tên modal cần quản lý
 * @returns Object chứa state và functions cho từng modal
 */
export const useModals = <T extends string>(
  modalNames: readonly T[]
): Record<T, UseModalReturn> & {
  closeAll: () => void;
  openAll: () => void;
} => {
  const [openModals, setOpenModals] = useState<Set<T>>(new Set());

  const createModalControl = (name: T): UseModalReturn => ({
    isOpen: openModals.has(name),
    open: () => {
      setOpenModals((prev) => new Set(prev).add(name));
    },
    close: () => {
      setOpenModals((prev) => {
        const next = new Set(prev);
        next.delete(name);
        return next;
      });
    },
    toggle: () => {
      setOpenModals((prev) => {
        const next = new Set(prev);
        if (next.has(name)) {
          next.delete(name);
        } else {
          next.add(name);
        }
        return next;
      });
    },
  });

  const closeAll = useCallback(() => {
    setOpenModals(new Set());
  }, []);

  const openAll = useCallback(() => {
    setOpenModals(new Set(modalNames));
  }, [modalNames]);

  const modals = modalNames.reduce(
    (acc, name) => {
      acc[name] = createModalControl(name);
      return acc;
    },
    {} as Record<T, UseModalReturn>
  );

  return {
    ...modals,
    closeAll,
    openAll,
  };
};

