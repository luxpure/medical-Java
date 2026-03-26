import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const PrivateRoute = ({ children }) => {
  const { token,user } = useAuth();
  return token ? children : <Navigate to="/" />;
};

export default PrivateRoute;