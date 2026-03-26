// components/hotel/RoomManagement/components/RoomModal/components/ImagesRoomForm.jsx
import React, { memo, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Star } from 'lucide-react';

const ImagesRoomForm = memo(({
  formData,
  onFieldChange,
  onRemoveExistingImage,
  editingRoom
}) => {
  const fileInputRef = useRef(null);

  // Gérer l'ajout d'images
  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    
    // Validation des fichiers
    const validFiles = files.filter(file => {
      // Vérifier le type
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} n'est pas une image valide`);
        return false;
      }
      
      // Vérifier la taille (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} dépasse 5MB`);
        return false;
      }
      
      return true;
    });

    if (validFiles.length > 0) {
      // Ajouter les nouvelles images
      onFieldChange('images', [...(formData.images || []), ...validFiles]);
    }
  };

  // Supprimer une nouvelle image (avant upload)
  const handleRemoveNewImage = (index) => {
    const newImages = [...formData.images];
    newImages.splice(index, 1);
    onFieldChange('images', newImages);
  };

  // Obtenir l'URL d'aperçu pour une nouvelle image
  const getPreviewUrl = (file) => {
    if (file instanceof File) {
      return URL.createObjectURL(file);
    }
    return '';
  };

  return (
    <div className="space-y-6">
      {/* Zone d'upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Images de la chambre
          </div>
        </label>
        
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all duration-300"
        >
          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-1">
            Cliquez pour ajouter des images
          </p>
          <p className="text-sm text-gray-500">
            JPEG, PNG, WEBP - Max 5MB par image
          </p>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>
      </div>

      {/* Images existantes (mode édition) */}
      {editingRoom && formData.existingImages?.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Images existantes
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {formData.existingImages.map((image) => (
              <div
                key={image.id}
                className="relative group rounded-lg overflow-hidden border-2 border-gray-200"
              >
                <img
                  src={`${import.meta.env.VITE_API_BASE_URL}/storage/${image.image_path}`}
                  alt="Chambre"
                  className="w-full h-32 object-cover"
                />
                
                {/* Badge image principale */}
                {image.is_principale && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                    <Star className="h-3 w-3 fill-current" />
                    <span>Principale</span>
                  </div>
                )}
                
                {/* Bouton de suppression */}
                <button
                  type="button"
                  onClick={() => onRemoveExistingImage(image.id)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Nouvelles images à uploader */}
      {formData.images?.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Nouvelles images ({formData.images.length})
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {formData.images.map((file, index) => (
              <div
                key={index}
                className="relative group rounded-lg overflow-hidden border-2 border-blue-200"
              >
                <img
                  src={getPreviewUrl(file)}
                  alt={`Nouvelle ${index + 1}`}
                  className="w-full h-32 object-cover"
                />
                
                {/* Badge nouvelle image */}
                <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded-md text-xs">
                  Nouveau
                </div>
                
                {/* Badge première image = principale */}
                {index === 0 && (
                  <div className="absolute top-2 left-20 bg-yellow-500 text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                    <Star className="h-3 w-3 fill-current" />
                    <span>Principale</span>
                  </div>
                )}
                
                {/* Bouton de suppression */}
                <button
                  type="button"
                  onClick={() => handleRemoveNewImage(index)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
                
                {/* Nom du fichier */}
                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-xs p-2 truncate">
                  {file.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info importante */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>💡 Info :</strong> La première image ajoutée sera définie comme image principale.
        </p>
      </div>
    </div>
  );
});

ImagesRoomForm.displayName = 'ImagesRoomForm';

export default ImagesRoomForm;