// hooks/useModal.js
import { useState } from 'react';

export const useModal = (initialState = false) => {
  const [isOpen, setIsOpen] = useState(initialState);
  const [modalData, setModalData] = useState(null);

  const open = (data = null) => {
    setIsOpen(true);
    if (data) setModalData(data);
  };

  const close = () => {
    setIsOpen(false);
    setModalData(null);
  };

  return {
    isOpen,
    modalData,
    open,
    close
  };
};