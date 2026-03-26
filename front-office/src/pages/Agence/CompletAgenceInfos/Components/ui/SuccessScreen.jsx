import { CheckCircle } from 'lucide-react';

export function SuccessScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Inscription réussie !</h2>
        <p className="text-gray-600 mb-6">
          Votre profil d'agence a été créé avec succès et est en cours de validation par notre équipe.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            Vous recevrez une notification par email une fois votre compte validé.
          </p>
        </div>
      </div>
    </div>
  );
}