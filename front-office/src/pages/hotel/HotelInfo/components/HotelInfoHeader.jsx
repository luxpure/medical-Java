// components/hotel/HotelInfo/components/HotelInfoHeader.jsx
import React from 'react';
import { Save, Edit, Loader } from 'lucide-react';

const HotelInfoHeader = ({ 
  isEditing, 
  onEdit, 
  onSave, 
  onCancel, 
  isSaving 
}) => {
  return (
    <div className="flex justify-between items-center bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-2xl shadow-lg text-white">
      <div>
        <h2 className="text-3xl font-bold">Informations de l'hôtel</h2>
        <p className="text-blue-100 mt-1">Gérez les détails de votre établissement</p>
      </div>
      
      <div className="flex space-x-3">
        {isEditing ? (
          <div className="flex space-x-2">
            <button
              onClick={onCancel}
              disabled={isSaving}
              className="px-5 py-2.5 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-all backdrop-blur-sm flex items-center shadow-md disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              onClick={onSave}
              disabled={isSaving}
              className="px-5 py-2.5 bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-all flex items-center disabled:opacity-50 shadow-md font-medium"
            >
              {isSaving ? (
                <>
                  <Loader className="w-5 h-5 mr-2 animate-spin" />
                  Sauvegarde...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  Sauvegarder
                </>
              )}
            </button>
          </div>
        ) : (
          <button
            onClick={onEdit}
            className="px-5 py-2.5 bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-all flex items-center shadow-md font-medium"
          >
            <Edit className="w-5 h-5 mr-2" />
            Modifier
          </button>
        )}
      </div>
    </div>
  );
};

export default HotelInfoHeader;