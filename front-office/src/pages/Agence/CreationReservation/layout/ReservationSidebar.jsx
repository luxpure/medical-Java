// layout/ReservationSidebar.jsx
import ReservationSummary from "../components/ReservationSummary";

export default function ReservationSidebar({ bookingData, currentStep }) {
  return (
    <div className="space-y-6">
      {/* Résumé */}
      <ReservationSummary bookingData={bookingData} currentStep={currentStep} />

      {/* Aide rapide */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-800 mb-3">💡 Aide rapide</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></span>
            Champs * obligatoires
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5"></span>
            Sauvegarde automatique
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-1.5"></span>
            Contact : support@agence.com
          </li>
        </ul>
      </div>
    </div>
  );
}
