// layout/ReservationHeader.jsx
import { Hotel, X } from "lucide-react";

export default function ReservationHeader({
  currentStep,
  totalSteps,
  reservation,
  onCancel,
}) {
  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl">
          <Hotel className="w-6 h-6 text-white" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Nouvelle Réservation
          </h1>

          <p className="text-gray-600 mt-1">
            Étape {currentStep} / {totalSteps} •{" "}
            <span className="font-medium text-blue-600">
              {reservation?.stay?.roomType || "Chambre standard"}
            </span>
          </p>
        </div>
      </div>

      <button
        onClick={onCancel}
        className="flex items-center gap-2 px-4 py-2.5 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <X className="w-4 h-4" />
        Annuler
      </button>
    </div>
  );
}
