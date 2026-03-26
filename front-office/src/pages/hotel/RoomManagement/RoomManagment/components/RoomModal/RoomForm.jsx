// components/hotel/RoomManagement/components/RoomModal/RoomForm.jsx
import React, { memo, useState } from 'react';
import { Shield, Volume2 } from 'lucide-react';
import DetailRoomForm from './components/DetailRoomForm';
import EquipmentRoomForm from './components/EquipmentRoomForm';
import ImagesRoomForm from './components/ImagesRoomForm';

const RoomForm = memo(({
  formData,
  onFieldChange,
  onEquipmentToggle,
  onSubmit,
  typesChambre,
  equipements,
  loadingTypes,
  loadingEquipments,
  isSubmitting,
  onCancel,
  editingRoom,
  onRemoveExistingImage
}) => {
  const [activeTab, setActiveTab] = useState('details');

  // 🔥 Navigation par onglets
  const tabs = [
    { id: 'details', label: 'Détails', icon: '🛏️' },
    { id: 'equipments', label: 'Équipements', icon: '⚡' },
    { id: 'media', label: 'Médias', icon: '📷' },
  ];

  return (
    <div className="bg-white rounded-2xl">
      {/* 🔥 En-tête avec onglets */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-1 p-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <span className="text-base">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={onSubmit} className="p-6">
        {/* 🔥 Sections dynamiques */}
        {activeTab === 'details' && (
          <DetailRoomForm
            formData={formData}
            onFieldChange={onFieldChange}
            typesChambre={typesChambre}
            loadingTypes={loadingTypes}
          />
        )}

        {activeTab === 'equipments' && (
          <EquipmentRoomForm
            formData={formData}
            onEquipmentToggle={onEquipmentToggle}
            equipements={equipements}
            loadingEquipments={loadingEquipments}
          />
        )}

        {activeTab === 'media' && (
          <ImagesRoomForm
            formData={formData}
            onFieldChange={onFieldChange}
            onRemoveExistingImage={onRemoveExistingImage}
            editingRoom={editingRoom}
          />
        )}

        {/* 🔥 Actions */}
        <div className="flex justify-end pt-6 mt-6 border-t border-gray-200">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="px-6 py-3 border-2 border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-400 transition-all duration-300 disabled:opacity-50 transform hover:scale-105"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl font-medium hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 flex items-center gap-3 disabled:opacity-50 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              {isSubmitting ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>{editingRoom ? "Modification..." : "Ajout..."}</span>
                </>
              ) : (
                <>
                  <span className="text-lg">{editingRoom ? "✏️" : "➕"}</span>
                  <span>{editingRoom ? "Modifier" : "Ajouter"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
});

RoomForm.displayName = 'RoomForm';

export default RoomForm;