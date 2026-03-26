import { useAuthModal } from "../../../context/AuthModalContext";
import AuthModal from "./AuthModal";

const GlobalAuthModal = () => {
  const { isAuthOpen, authMode, closeAuthModal } = useAuthModal();

  return (
    <AuthModal
      isOpen={isAuthOpen}
      onClose={closeAuthModal}
      initialMode={authMode}
    />
  );
};

export default GlobalAuthModal;