import React, { memo, useMemo } from 'react';
import { Sparkles, Loader2, X, Tag, Plus } from 'lucide-react';
import { useReservationExtras } from './hooks/useReservationExtras';
import ServiceCard from './components/ServiceCard';
import CategoryFilter from './components/CategoryFilter';
import SelectedServicesSummary from './components/SelectedServicesSummary';

const Step3ServicesExtras = memo(({ reservation, updateReservation, bookingData }) => {
  const {
    availableServices,
    categories,
    loading,
    error,
    selectedCategory,
    currentPage,
    totalPages,
    totalServices,
    hasMorePages,
    isLoadingMore,
    filteredServices,
    statistics,
    setSelectedCategory,
    fetchHotelServices,
    loadMoreServices,
    handleServiceToggle,
    updateServiceQuantity,
    formatCurrency
  } = useReservationExtras(reservation, updateReservation, bookingData);
  // Services à afficher selon la catégorie sélectionnée
  const displayedServices = useMemo(() => {
    if (selectedCategory === 'all') {
      return filteredServices;
    }
    return filteredServices.filter(s => s.category === selectedCategory);
  }, [filteredServices, selectedCategory]);

  // Loading state
  if (loading && currentPage === 1) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-gray-600">Chargement des services...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4 text-center">
          <div className="p-3 bg-red-100 rounded-full">
            <X className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800">Erreur de chargement</h3>
          <p className="text-gray-600 max-w-md">{error}</p>
          <button
            onClick={() => fetchHotelServices(1, false)}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  // Empty state
  if (availableServices.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4 text-center">
          <div className="p-3 bg-gray-100 rounded-full">
            <Tag className="w-8 h-8 text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800">Aucun service disponible</h3>
          <p className="text-gray-600 max-w-md">
            Aucun service n'est actuellement disponible pour cet hôtel.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 space-y-8 animate-fadeIn">
      {/* En-tête */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Sparkles className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Services & Extras</h2>
            <p className="text-gray-600 mt-1">
              {totalServices} services disponibles • {statistics.totalSelected} sélectionnés
            </p>
          </div>
        </div>
      </div>

      {/* Filtres catégories */}
      <CategoryFilter
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={categories}
      />

      {/* Grille des services */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedServices.map(service => {
          const isSelected = (reservation.services?.extras || []).some(
            e => e.id === service.id
          );
          const selectedExtra = isSelected
            ? (reservation.services?.extras || []).find(e => e.id === service.id)
            : null;

          return (
            <ServiceCard
              key={service.id}
              service={service}
              isSelected={isSelected}
              selectedExtra={selectedExtra}
              onToggle={handleServiceToggle}
              onUpdateQuantity={updateServiceQuantity}
              formatCurrency={formatCurrency}
            />
          );
        })}
      </div>

      {/* Bouton "Charger plus" */}
      {hasMorePages && (
        <div className="flex justify-center pt-4">
          <button
            onClick={loadMoreServices}
            disabled={isLoadingMore}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 
                     text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 
                     disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Chargement...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Charger plus ({totalServices - availableServices.length} restants)
              </>
            )}
          </button>
        </div>
      )}

      {/* Indicateur de pagination */}
      {totalPages > 1 && (
        <div className="text-center text-sm text-gray-500">
          Page {currentPage} sur {totalPages}
        </div>
      )}

      {/* Résumé des sélections */}
      <SelectedServicesSummary
        selectedExtras={reservation.services?.extras}
        formatCurrency={formatCurrency}
        getSelectedServicesTotal={statistics.selectedTotal}
      />

      {/* Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-gray-50 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">
            {statistics.totalAvailable}
          </div>
          <div className="text-gray-600 text-sm">Services disponibles</div>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">
            {statistics.totalSelected}
          </div>
          <div className="text-gray-600 text-sm">Services sélectionnés</div>
        </div>
        <div className="p-4 bg-gray-50 rounded-lg text-center">
          <div className="text-2xl font-bold text-amber-600">
            {formatCurrency(statistics.selectedTotal)}
          </div>
          <div className="text-gray-600 text-sm">Total extras</div>
        </div>
      </div>
    </div>
  );
});

Step3ServicesExtras.displayName = 'Step3ServicesExtras';
export default Step3ServicesExtras;