import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");
    const role = searchParams.get("role");    
    if (token) {
      loginWithToken(token)
        .then(() => {
          // Redirection selon le rôle
          if (role === 'agence') {
            navigate("/agence/complete-info");
          } else if (role === 'hotel') {
            navigate("/hotel/complete-info");
          } else {
            navigate("/"); // fallback pour autres rôles
          }
        })
        .catch((err) => {
          console.error("Erreur lors du login auto:", err);
          navigate("/");
        });
    }
  }, [searchParams, loginWithToken, navigate]);

  return <p className="text-center mt-20 text-lg text-gray-700">Vérification en cours...</p>;
}