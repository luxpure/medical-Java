import React, { useState, useCallback } from "react";
import { Filter, Download } from "lucide-react";

const HeaderFilters = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("jour");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const periodOptions = [
    { value: "jour", label: "Aujourd'hui" },
    { value: "semaine", label: "Cette semaine" },
    { value: "mois", label: "Ce mois" },
    { value: "annee", label: "Cette année" },
  ];

  const handlePeriodChange = useCallback((e) => {
    setSelectedPeriod(e.target.value);
  }, []);

  const handleStartDateChange = useCallback((e) => {
    setStartDate(e.target.value);
  }, []);

  const handleEndDateChange = useCallback((e) => {
    setEndDate(e.target.value);
  }, []);

  const handleExport = useCallback(() => {
    
  }, []);

  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 shadow-md mb-6">
      <div className="flex flex-col text-white lg:flex-row lg:items-center lg:justify-between gap-4">
        
        {/* Titre */}
        <div>
          <h1 className="text-2xl font-bold">Bienvenue, Omar ! 👋</h1>
          <p>Voici un aperçu de votre activité aujourd'hui</p>
        </div>

        {/* Filtres */}
        <div className="flex flex-col sm:flex-row gap-4">
          
          {/* Sélection période */}
          <div className="flex  items-center gap-2">
            <Filter className="h-5 w-5" />
            <select
              value={selectedPeriod}
              onChange={handlePeriodChange}
              className="px-3 text-white py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
            >
              {periodOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Dates */}
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={handleStartDateChange}
              className="px-3 text-white py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
            <span>à</span>
            <input
              type="date"
              value={endDate}
              onChange={handleEndDateChange}
              className="px-3 text-white py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
          </div>
        </div>

        {/* Bouton export */}
        <button 
          onClick={handleExport}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 text-gray-900 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Exporter le rapport</span>
        </button>
      </div>
    </div>
  );
};

export default HeaderFilters;