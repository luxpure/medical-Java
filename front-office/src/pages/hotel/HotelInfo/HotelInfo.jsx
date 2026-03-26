// components/hotel/HotelInfo/HotelInfo.jsx
import React, { memo, lazy, Suspense } from 'react';
import { useHotelInfo } from './hooks/useHotelInfo';

const HotelInfoHeader = lazy(() => import('./components/HotelInfoHeader'));
const GeneralInfoSection = lazy(() => import('./components/GeneralInfoSection'));
const AdditionalInfoSection = lazy(() => import('./components/AdditionalInfoSection'));
const ProfileCompletionCard = lazy(() => import('./components/ProfileCompletionCard'));
const ProfileCompletionModal = lazy(() => import('./components/ProfileCompletionModal'));
const ServicesSection = lazy(() => import('./components/ServicesSection'));
const PhotosSection = lazy(() => import('./components/PhotosSection'));
const Lightbox = lazy(() => import('../../../components/common/UI/Lightbox'));
const LoadingState = lazy(() => import('../../../components/Layout/LoadingState'));
const ErrorState = lazy(() => import('../../../components/Layout/ErrorState'));

const HotelInfo = memo(() => {
  const {
    hotelData,
    isEditing,
    isLoading,
    error,
    equipementsList,
    servicesList,
    selectedEquipements,
    selectedServices,
    photos,
    lightboxOpen,
    currentImageIndex,
    setSelectedEquipements,
    setSelectedServices,
    handleInputChange,
    handleSave,
    handleCancel,
    handlePhotoUpload,
    handlePhotoDelete,
    toggleEditing,
    refetch,
    uploadProgress,
    closeLightbox,
    navigateLightbox,
    openLightbox,
    isSaving,
    hasUnsavedChanges,
    modifiedFields,
    saveProgress,
    completionStats,
    isCompletionModalOpen,
    openCompletionModal,
    closeCompletionModal,
    handleSaveFromModal // ✅ AJOUT IMPORTANT !
  } = useHotelInfo();
  if (isLoading) return <LoadingState message="Chargement des informations de l'hôtel..." />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!hotelData) return <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-xl p-6 m-6">Aucune donnée disponible</div>;

  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-600">Chargement...</div>}>
      <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
        <HotelInfoHeader 
          isEditing={isEditing}
          onEdit={toggleEditing}
          onSave={handleSave}
          onCancel={handleCancel}
          isSaving={isSaving}
          hasUnsavedChanges={hasUnsavedChanges}
          saveProgress={saveProgress}
          modifiedFields={modifiedFields}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* ✅ CARTE DE COMPLÉTION DU PROFIL */}
            {!isEditing && (
              <ProfileCompletionCard 
                hotelData={hotelData}
                onStartCompletion={openCompletionModal}
                completionPercentage={completionStats}
              />
            )}
            
            <GeneralInfoSection 
              hotelData={hotelData}
              isEditing={isEditing}
              onInputChange={handleInputChange}
              modifiedFields={modifiedFields}
            />
            
            <AdditionalInfoSection
              hotelData={hotelData}
              isEditing={isEditing}
              onInputChange={handleInputChange}
            />
          </div>

          <div className="space-y-6">
            <ServicesSection
              title="Équipements"
              items={equipementsList}
              selectedItems={selectedEquipements}
              onSelectionChange={setSelectedEquipements}
              isEditing={isEditing}
              color="blue"
            />

            <ServicesSection
              title="Services"
              items={servicesList}
              selectedItems={selectedServices}
              onSelectionChange={setSelectedServices}
              isEditing={isEditing}
              color="green"
            />

            <PhotosSection
              photos={photos}
              isEditing={isEditing}
              onPhotoUpload={handlePhotoUpload}
              uploadProgress={uploadProgress}
              onPhotoDelete={handlePhotoDelete}
              onOpenLightbox={openLightbox}
            />
          </div>
        </div>

        {/* ✅ MODAL PLACÉE EN DEHORS DU GRID POUR ÉVITER LES PROBLÈMES DE Z-INDEX */}
        <ProfileCompletionModal
          isOpen={isCompletionModalOpen}
          onClose={closeCompletionModal}
          hotelData={hotelData}
          handleSaveFromModal={handleSaveFromModal} 
        />

        <Lightbox
          isOpen={lightboxOpen}
          onClose={closeLightbox}
          images={photos}
          currentIndex={currentImageIndex}
          onNavigate={navigateLightbox}
          imageAlt="Photo de l'hôtel"
        />
      </div>
    </Suspense>
  );
});

HotelInfo.displayName = 'HotelInfo';
export default HotelInfo;