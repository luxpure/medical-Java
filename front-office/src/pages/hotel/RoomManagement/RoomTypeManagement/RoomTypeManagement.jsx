// components/hotel/RoomManagement/RoomTypeManagement/RoomTypeManagement.jsx
import React, { memo, lazy, Suspense } from 'react';
import { Layers, Plus } from 'lucide-react';
import { useRoomTypeManagement } from './hooks/useRoomTypeManagement';
import PageHeader from '../../../../components/Layout/PageHeader';


// 🔥 Lazy loading des composants lourds
const RoomTypeStats = lazy(() => import('./components/RoomTypeStats'));
const RoomTypeFilters = lazy(() => import('./components/RoomTypeFilters'));
const RoomTypeGrid = lazy(() => import('./components/RoomTypeGrid'));
const RoomTypeModal = lazy(() => import('./components/RoomTypeModal'));
const RoomTypeDetailModal = lazy(() => import('./components/RoomTypeDetailModal'));
const Pagination = lazy(() => import('../../../../components/common/UI/Pagination'));

const RoomTypeManagement = memo(() => {
  const {
    // 🔥 Données
    roomTypes,
    filteredRoomTypes,
    stats,
    
    // 🔥 États
    isLoading,
    roomTypeModal,
    formData,
    
    // 🔥 Actions
    handleAddRoomType,
    handleEditRoomType,
    handleDeleteRoomType,
    handleSubmit,
    updateField,
    handleImageChange,
    handleRemoveImage,
    handleViewDetails, 
    selectedRoomType,  
    detailModal,  
    isDetailLoading,
    // 🔥 Filtres
    searchTerm,
    sortBy,
    setSearchTerm,
    setSortBy,
    
    // 🔥 Pagination
    pagination,
    
    // 🔥 États mutations
    isSaving,
    isDeleting,
  } = useRoomTypeManagement();

  return (
    <div className="space-y-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen p-6">
      {/* 🔥 En-tête de page */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <PageHeader
          title="Types de Chambres"
          subtitle="Gérez les différents types de chambres de votre établissement"
          icon={<Layers className="h-8 w-8 text-purple-600" />}
        />

        <button
          onClick={handleAddRoomType}
          className="group px-6 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
        >
          <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
          <span className="font-semibold">Nouveau Type</span>
        </button>
      </div>

      {/* 🔥 Statistiques */}
      <Suspense>
        <RoomTypeStats stats={stats} loading={isLoading} />
      </Suspense>

      {/* 🔥 Filtres et recherche */}
      <Suspense >
        <RoomTypeFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />
      </Suspense>

      {/* 🔥 Grille des types de chambres */}
      <Suspense>
        <RoomTypeGrid
          roomTypes={pagination.paginatedItems}
          isLoading={isLoading}
          onEditRoomType={handleEditRoomType}
          onDeleteRoomType={handleDeleteRoomType}
          isDeleting={isDeleting}
          onViewDetails={handleViewDetails}
        />
      </Suspense>

      {/* 🔥 Pagination */}
      {filteredRoomTypes.length > 0 && (
        <Suspense >
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={pagination.setCurrentPage}
            totalItems={filteredRoomTypes.length}
            itemsPerPage={pagination.itemsPerPage}
          />
        </Suspense>
      )}

      {/* 🔥 Modal d'ajout/modification */}
      <Suspense >
        <RoomTypeModal
          isOpen={roomTypeModal.isOpen}
          onClose={roomTypeModal.close}
          roomType={roomTypeModal.modalData}
          formData={formData}
          onFieldChange={updateField}
          onSubmit={handleSubmit}
          onImageChange={handleImageChange}
          onRemoveImage={handleRemoveImage}
          isSubmitting={isSaving}
        />
      </Suspense>
      <Suspense>
        {detailModal.isOpen && (
          <RoomTypeDetailModal 
            isOpen={detailModal.isOpen} // Ajout de la prop isOpen
            data={selectedRoomType} 
            isLoading={isDetailLoading} // Ajout crucial de l'état de chargement
            onClose={detailModal.close} 
          />
        )}
      </Suspense>
    </div>
  );
});

RoomTypeManagement.displayName = 'RoomTypeManagement';

export default RoomTypeManagement;