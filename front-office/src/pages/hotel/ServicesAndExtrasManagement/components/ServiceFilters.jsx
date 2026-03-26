// components/ServiceFilters.jsx

import { useState, useEffect } from "react";
import { Search, Filter, X, Calendar } from "lucide-react";

const ServiceFilters = ({ categories, onFilterChange, loading }) => {
  const [filters, setFilters] = useState({
    search: "",
    category_id: "",
    active: false,
    date: "",
    sort_by: "name",
    sort_order: "asc",
  });

  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const debounce = setTimeout(() => {
      onFilterChange(filters);
    }, 500);

    return () => clearTimeout(debounce);
  }, [filters, onFilterChange]);

  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    const defaultFilters = {
      search: "",
      category_id: "",
      active: true,
      date: "",
      sort_by: "name",
      sort_order: "asc",
    };
    setFilters(defaultFilters);
  };

  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'active' || key === 'sort_by' || key === 'sort_order') return false;
    return value !== "" && value !== null;
  }).length;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
      {/* Barre de recherche principale */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Recherche */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un service..."
            value={filters.search}
            onChange={(e) => handleChange("search", e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            disabled={loading}
          />
        </div>

        {/* Bouton filtres avancés */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`
            flex items-center gap-2 px-4 py-2.5 border rounded-lg transition-all
            ${showFilters 
              ? 'bg-blue-50 border-blue-500 text-blue-700' 
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }
          `}
        >
          <Filter className="h-5 w-5" />
          <span className="hidden sm:inline">Filtres</span>
          {activeFiltersCount > 0 && (
            <span className="bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>

        {/* Bouton reset */}
        {activeFiltersCount > 0 && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all"
          >
            <X className="h-5 w-5" />
            <span className="hidden sm:inline">Réinitialiser</span>
          </button>
        )}
      </div>

      {/* Filtres avancés */}
      {showFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Catégorie */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Catégorie
            </label>
            <select
              value={filters.category_id}
              onChange={(e) => handleChange("category_id", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            >
              <option value="">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.active_services_count || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Calendar className="inline h-4 w-4 mr-1" />
              Date de disponibilité
            </label>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => handleChange("date", e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>

          {/* Tri */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Trier par
            </label>
            <div className="flex gap-2">
              <select
                value={filters.sort_by}
                onChange={(e) => handleChange("sort_by", e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              >
                <option value="name">Nom</option>
                <option value="price">Prix</option>
                <option value="duration">Durée</option>
                <option value="created_at">Date création</option>
              </select>
              <button
                onClick={() => handleChange("sort_order", filters.sort_order === "asc" ? "desc" : "asc")}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
                disabled={loading}
              >
                {filters.sort_order === "asc" ? "↑" : "↓"}
              </button>
            </div>
          </div>

          {/* Statut */}
          <div className="flex items-center">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={filters.active}
                onChange={(e) => handleChange("active", e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                disabled={loading}
              />
              <span className="ml-2 text-sm text-gray-700">
                Afficher uniquement les services actifs
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceFilters;