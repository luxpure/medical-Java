// components/hotel/HotelInfo/components/PhotosSection.jsx
import React, { useState } from 'react';
import { Upload, Plus, X, ChevronDown, ChevronUp, Expand } from 'lucide-react';

const PhotosSection = ({
  photos = [],
  isEditing,
  onPhotoUpload,
  onPhotoDelete,
  onOpenLightbox, // Nouvelle prop
  uploadProgress = {}
}) => {
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    if (isEditing) {
      const files = Array.from(e.dataTransfer.files);
      onPhotoUpload({ target: { files } });
    }
  };

  const displayedPhotos = showAllPhotos ? photos : photos.slice(0, 4);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Photos</h3>
      
      {isEditing && (
        <div 
          className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center mb-4 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => document.getElementById('photo-upload').click()}
        >
          <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
          <p className="text-sm text-gray-600">Glissez-déposez vos photos ici ou cliquez pour parcourir</p>
          <p className="text-xs text-gray-500 mt-1">Formats supportés: JPG, PNG, WEBP</p>
          <input 
            type="file" 
            id="photo-upload" 
            onChange={onPhotoUpload} 
            className="hidden" 
            multiple 
            accept="image/jpeg,image/png,image/webp"
          />
        </div>
      )}

      {photos.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <p>Aucune photo disponible</p>
          {isEditing && (
            <button 
              onClick={() => document.getElementById('photo-upload').click()}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center mx-auto"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter des photos
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 mt-6">
            {displayedPhotos.map((photo, index) => (
              <div 
                key={photo.id} 
                className="relative group overflow-hidden rounded-xl shadow-md hover:shadow-lg transition-all duration-300 aspect-square cursor-pointer"
                onClick={() => onOpenLightbox(index)}
              >
                <img
                  src={photo.url} 
                  alt="Photo Hôtel"
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Overlay avec icône d'expansion */}
                <div className="absolute inset-0  bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-white">
                    <Expand className="h-8 w-8" />
                  </div>
                </div>
                
                {isEditing && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Empêche l'ouverture de la lightbox
                      onPhotoDelete(photo.id);
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md hover:bg-red-600"
                    aria-label="Supprimer la photo"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                {Object.keys(uploadProgress || {}).length > 0 && (
                  <div className="space-y-2 mt-4">
                    {Object.entries(uploadProgress).map(([fileName, progress]) => (
                      <div key={fileName} className="w-full bg-gray-200 rounded-full h-3 relative">
                        <div
                          className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                        <span className="absolute left-2 top-[-20px] text-xs text-gray-600">
                          {fileName} ({progress}%)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {photos.length > 4 && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setShowAllPhotos(!showAllPhotos)}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-md flex items-center justify-center mx-auto space-x-2"
              >
                <span>{showAllPhotos ? 'Voir moins' : `Voir toutes les photos (${photos.length})`}</span>
                {showAllPhotos ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PhotosSection;