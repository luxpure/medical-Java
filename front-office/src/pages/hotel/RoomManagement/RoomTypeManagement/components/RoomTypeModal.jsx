// components/hotel/RoomManagement/RoomTypeManagement/components/RoomTypeModal.jsx
import { memo } from 'react';
import { X, Save, Image as ImageIcon, Trash2 } from 'lucide-react';
const API_BASE_URL = import.meta.env.VITE_STORAGE_URL ;
const RoomTypeModal = memo(({ 
  isOpen, 
  onClose, 
  roomType, 
  formData, 
  onFieldChange, 
  onSubmit, 
  onImageChange,
  onRemoveImage,
  isSubmitting 
}) => {
  
  if (!isOpen) return null;

  const isEditing = !!roomType;

  const handleImageClick = () => {
    document.getElementById('roomTypeImageInput').click();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl transform transition-all">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 p-4 flex items-center justify-between">
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white mb-1">
              {isEditing ? 'Modifier le Type' : 'Nouveau Type de Chambre'}
            </h2>
            <p className="text-white/90 text-sm">
              {isEditing ? `Modifiez les informations de ${roomType.nom}` : 'Créez un nouveau type de chambre'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
            aria-label="Fermer"
          >
            <X className="h-6 w-6 text-white" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            
            {/* Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Image du Type
              </label>
              
              <div className="relative">
                {formData.image_preview || formData.existing_image ? (
                  <div className="relative group">
                    <img
                      src={formData.image_preview || `${API_BASE_URL}${formData.existing_image.startsWith('/') ? '' : '/'}${formData.existing_image}`}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-2xl border-2 border-gray-200"
                    />
                    
                    {/* Overlay avec actions */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleImageClick}
                        className="px-4 py-2 bg-white text-gray-900 rounded-xl font-medium hover:bg-gray-100 transition-colors flex items-center gap-2"
                      >
                        <ImageIcon className="h-4 w-4" />
                        Changer
                      </button>
                      <button
                        type="button"
                        onClick={onRemoveImage}
                        className="px-4 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Supprimer
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleImageClick}
                    className="w-full h-64 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center gap-3 hover:border-purple-500 hover:bg-purple-50 transition-all group"
                  >
                    <div className="bg-gradient-to-br from-purple-100 to-pink-100 p-4 rounded-2xl group-hover:scale-110 transition-transform">
                      <ImageIcon className="h-8 w-8 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 mb-1">
                        Cliquez pour ajouter une image
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG jusqu'à 5MB
                      </p>
                    </div>
                  </button>
                )}
                
                <input
                  id="roomTypeImageInput"
                  type="file"
                  accept="image/*"
                  onChange={onImageChange}
                  className="hidden"
                />
              </div>
            </div>

            {/* Nom */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nom du Type <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.nom}
                onChange={(e) => onFieldChange('nom', e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all"
                placeholder="Ex: Suite Deluxe"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => onFieldChange('description', e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all resize-none"
                placeholder="Description détaillée du type de chambre..."
              />
            </div>

            {/* Grid: Capacité, Prix, Ordre */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Capacité Max */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Capacité Max <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={formData.capacite_max}
                    onChange={(e) => onFieldChange('capacite_max', parseInt(e.target.value))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all"
                    required
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                    pers.
                  </span>
                </div>
              </div>

              {/* Prix Base */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Prix Base
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.prix_base}
                    onChange={(e) => onFieldChange('prix_base', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all"
                    placeholder="0.00"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                    MAD
                  </span>
                </div>
              </div>

              {/* Ordre d'affichage */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ordre
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.ordre_affichage}
                  onChange={(e) => onFieldChange('ordre_affichage', parseInt(e.target.value))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all"
                />
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="bg-blue-100 p-2 rounded-lg flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-blue-900 mb-1">
                    Information
                  </p>
                  <p className="text-xs text-blue-700 leading-relaxed">
                    L'ordre d'affichage détermine la position du type dans les listes. 
                    Les valeurs plus petites apparaissent en premier.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </form>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition-all"
          >
            Annuler
          </button>
          
          <button
            type="submit"
            onClick={onSubmit}
            disabled={isSubmitting}
            className={`px-6 py-3 rounded-xl font-semibold flex items-center gap-2 shadow-lg transition-all ${
              isSubmitting
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white transform hover:scale-105'
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                <span>Enregistrement...</span>
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                <span>{isEditing ? 'Modifier' : 'Créer'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

RoomTypeModal.displayName = 'RoomTypeModal';

export default RoomTypeModal;