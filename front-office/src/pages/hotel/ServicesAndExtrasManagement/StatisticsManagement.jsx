// pages/hotel/ServicesAndExtrasManagement/StatisticsManagement.jsx
// ============================================================
// MODULE : STATISTIQUES DES SERVICES
// Responsabilité : sélection service, affichage stats, graphiques
// Hook utilisé   : useServices (loadStatistics, statistics)
// ============================================================

import { useEffect } from "react";
import useServices from "./hooks/useServices";
import ServiceStatistics from "./components/ServiceStatistics";

const StatisticsManagement = () => {

  const {
    services,
    statistics,
    loading,
    loadServices,
    loadStatistics,
  } = useServices();

  useEffect(() => {
    loadServices();
  }, []);

  // ── RENDER ─────────────────────────────────────────────────

  return (
    <>
      {/* Sélecteur de service */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sélectionner un service
        </label>
        <select
          onChange={(e) => {
            const serviceId = parseInt(e.target.value);
            if (serviceId) loadStatistics(serviceId);
          }}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">-- Choisir un service --</option>
          {services.map((service) => (
            <option key={service.services_id} value={service.services_id}>
              {service.name}
            </option>
          ))}
        </select>
      </div>

      {/* Widgets statistiques */}
      <ServiceStatistics statistics={statistics} loading={loading} />

      {/* Détails par statut & revenus */}
      {statistics && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Détails des réservations
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Par statut */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">Par statut</h4>
              <div className="space-y-2">
                {Object.entries(statistics.by_status || {}).map(([status, count]) => {
                  const STATUS_LABELS = {
                    pending:   "En attente",
                    confirmed: "Confirmées",
                    completed: "Terminées",
                    cancelled: "Annulées",
                  };
                  return (
                    <div
                      key={status}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <span className="text-sm text-gray-700">
                        {STATUS_LABELS[status] ?? status}
                      </span>
                      <span className="text-sm font-semibold text-gray-900">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Revenus */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">Revenus</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm text-gray-700">Total</span>
                  <span className="text-sm font-semibold text-green-700">
                    {(statistics.revenue?.total || 0).toFixed(2)} MAD
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm text-gray-700">Payé</span>
                  <span className="text-sm font-semibold text-blue-700">
                    {(statistics.revenue?.paid || 0).toFixed(2)} MAD
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <span className="text-sm text-gray-700">En attente</span>
                  <span className="text-sm font-semibold text-orange-700">
                    {(statistics.revenue?.pending || 0).toFixed(2)} MAD
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default StatisticsManagement;