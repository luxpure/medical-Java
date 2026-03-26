// pages/hotel/ServicesAndExtrasManagement/index.jsx
// ============================================================
// ORCHESTRATEUR PRINCIPAL
// Responsabilité : layout global, tabs, routing entre sous-modules
// ============================================================

import { useState, useCallback } from "react";
import { List, Calendar, BarChart3, PackagePlus, Plus } from "lucide-react";

import PageHeader from "../../../components/Layout/PageHeader";
import ServicesManagement from "./ServicesManagement";
import ReservationsManagement from "./ReservationsManagement";
import StatisticsManagement from "./StatisticsManagement";

const TABS = [
  { id: "services",      label: "Services",      icon: List },
  { id: "reservations",  label: "Réservations",  icon: Calendar },
  { id: "statistics",    label: "Statistiques",  icon: BarChart3 },
];

const ServicesAndExtrasManagement = () => {
  const [activeTab, setActiveTab] = useState("services");

  // ── Ref vers ServicesManagement pour déclencher l'ouverture du modal ──
  const [openCreateService, setOpenCreateService] = useState(false);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">

        {/* ── HEADER ─────────────────────────────────────────────── */}
        <PageHeader
          title="Gestion des Services & Extras"
          subtitle="Gérez les services de votre hôtel (Spa, Restaurant, Activités, etc.)"
          icon={<PackagePlus className="h-8 w-8 text-blue-600" />}
          action={
            activeTab === "services"
              ? {
                  label: "Ajouter un service",
                  icon: <Plus className="h-5 w-5" />,
                  onClick: () => setOpenCreateService(true),
                }
              : undefined
          }
          className="mb-8"
        />

        {/* ── TABS ───────────────────────────────────────────────── */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => handleTabChange(id)}
                  className={`
                    flex items-center gap-2 px-6 py-4 font-medium transition-all whitespace-nowrap
                    ${isActive
                      ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"}
                  `}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── CONTENT ────────────────────────────────────────────── */}
        <div className="space-y-6">

          {activeTab === "services" && (
            <ServicesManagement
              triggerCreateModal={openCreateService}
              onCreateModalHandled={() => setOpenCreateService(false)}
            />
          )}

          {activeTab === "reservations" && (
            <ReservationsManagement />
          )}

          {activeTab === "statistics" && (
            <StatisticsManagement />
          )}

        </div>
      </div>
    </div>
  );
};

export default ServicesAndExtrasManagement;