// components/hotel/RoomManagement/RoomManagement.jsx
import React, { memo, lazy, Suspense } from 'react';
import { Home, Plus } from 'lucide-react';
import { useRoomManagement } from './hooks/useRoomManagement';
import PageHeader from '../../../../components/Layout/PageHeader';
import ExportDropdown from './components/ExportDropdown';

// 🔥 Lazy loading des composants lourds
const RoomStats = lazy(() => import('./components/RoomStats/RoomStats'));
const RoomFilters = lazy(() => import('./components/RoomFilters/RoomFilters'));
const RoomTable = lazy(() => import('./components/RoomTable/RoomTable'));
const RoomModal = lazy(() => import('./components/RoomModal/RoomModal'));
const Pagination = lazy(() => import('../../../../components/common/UI/Pagination'));

// 🔥 Fallback de chargement optimisé
const TableLoadingFallback = () => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
    <div className="animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex space-x-4 mb-4">
          <div className="h-12 bg-gray-200 rounded flex-1"></div>
        </div>
      ))}
    </div>
  </div>
);

const RoomManagement = memo(() => {
  const {
    // 🔥 Données
    rooms,
    filteredRooms,
    stats,
    typesChambre,
    equipements,
    
    // 🔥 États
    isLoading,
    loadingTypes,
    loadingEquipments,
    roomModal,
    formData,
    
    // 🔥 Actions
    handleAddRoom,
    handleEditRoom,
    handleDeleteRoom,
    handleSubmit,
    updateField,
    handleEquipmentToggle,
    handleRemoveExistingImage, // ✅ AJOUTER CETTE LIGNE
    
    // 🔥 Filtres
    searchTerm,
    filterValue,
    setSearchTerm,
    setFilterValue,

    //exportation
    exportExcel,
    exportPDF,
    
    // 🔥 Pagination
    pagination,
    
    // 🔥 Utilitaires
    getStatutColor,
    
    // 🔥 États mutations
    isSaving,
  } = useRoomManagement();

  return (
    <div className="space-y-6 bg-gray-50 min-h-screen p-6">
      {/* 🔥 En-tête de page */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {/* Partie gauche : titre + sous-titre */}
        <PageHeader
          title="Gestion des chambres"
          subtitle="Gérez toutes les chambres de votre établissement"
          icon={<Home className="h-8 w-8 text-blue-600" />}
        />

        {/* Partie droite : bouton + export alignés */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleAddRoom}
            className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl hover:from-blue-700 hover:to-indigo-800 flex items-center space-x-2 shadow-md hover:shadow-lg transition-all duration-200"
          >
            <Plus className="h-5 w-5" />
            <span>Nouvelle chambre</span>
          </button>

          <ExportDropdown
            onExportExcel={exportExcel}
            onExportPDF={exportPDF}
          />
        </div>
      </div>

      

      {/* 🔥 Statistiques */}
      <Suspense fallback={
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="p-5 rounded-2xl shadow-sm border border-gray-100 bg-gray-100 animate-pulse h-24"></div>
          ))}
        </div>
      }>
        <RoomStats stats={stats} loading={isLoading} />
      </Suspense>

      {/* 🔥 Filtres et recherche */}
      <Suspense fallback={
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 h-16 animate-pulse"></div>
      }>
        <RoomFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filterValue={filterValue}
          onFilterChange={setFilterValue}
        />
      </Suspense>

      {/* 🔥 Tableau des chambres */}
      <Suspense fallback={<TableLoadingFallback />}>
        <RoomTable
          rooms={pagination.paginatedItems}
          filteredRooms={filteredRooms}
          isLoading={isLoading}
          onEditRoom={handleEditRoom}
          onDeleteRoom={handleDeleteRoom}
          onAddRoom={handleAddRoom}
          getStatutColor={getStatutColor}
        />
      </Suspense>

      {/* 🔥 Pagination */}
      {filteredRooms.length > 0 && (
        <Suspense fallback={<div className="h-10"></div>}>
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={pagination.setCurrentPage}
            totalItems={filteredRooms.length}
            itemsPerPage={pagination.itemsPerPage}
          />
        </Suspense>
      )}

      {/* 🔥 Modal d'ajout/modification */}
      <Suspense fallback={null}>
        <RoomModal
          isOpen={roomModal.isOpen}
          onClose={roomModal.close}
          room={roomModal.modalData}
          formData={formData}
          onFieldChange={updateField}
          onEquipmentToggle={handleEquipmentToggle}
          onSubmit={handleSubmit}
          typesChambre={typesChambre}
          equipements={equipements}
          loadingTypes={loadingTypes}
          loadingEquipments={loadingEquipments}
          isSubmitting={isSaving}
          onRemoveExistingImage={handleRemoveExistingImage} // ✅ AJOUTER CETTE LIGNE
        />
      </Suspense>
    </div>
  );
});

RoomManagement.displayName = 'RoomManagement';

export default RoomManagement;