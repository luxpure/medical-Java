import Navbar from "./components/Navbar";
import { useAuthModal } from "../../context/AuthModalContext";
import { cloneElement, isValidElement } from "react";

export default function VitrineLayout({ children }) {
  const { openAuthModal } = useAuthModal();

  // ✅ Injecter les props uniquement si l'enfant les accepte (comme HomePage)
  const childrenWithProps = isValidElement(children)
    ? cloneElement(children, {
        onLoginClick: () => openAuthModal("login"),
        onRegisterClick: () => openAuthModal("register"),
        onGetStartedClick: () => openAuthModal("register"),
      })
    : children;

  return (
    <>
      <Navbar
        onLoginClick={() => openAuthModal("login")}
        onRegisterClick={() => openAuthModal("register")}
      />
      
      {childrenWithProps}
    </>
  );
}