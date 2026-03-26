// components/hotel/RoomManagement/components/RoomModal/RoomModal.jsx
import React, { memo } from 'react';
import { Plus, Edit3, X, Loader } from 'lucide-react';
import Modal from '../../../../../../components/common/UI/Modal';
import RoomForm from './RoomForm';

const RoomModal = memo(({
  isOpen,
  onClose,
  room,
  formData,
  onFieldChange,
  onEquipmentToggle,
  onSubmit,
  typesChambre,
  equipements,
  loadingTypes,
  loadingEquipments,
  isSubmitting,
  onRemoveExistingImage
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          {room ? (
            <>
              <Edit3 className="h-5 w-5 text-blue-600" />
              <span>Modifier la chambre</span>
            </>
          ) : (
            <>
              <Plus className="h-5 w-5 text-blue-600" />
              <span>Ajouter une chambre</span>
            </>
          )}
        </div>
      }
      size="lg"
    >
      <RoomForm
        formData={formData}
        onFieldChange={onFieldChange}
        onEquipmentToggle={onEquipmentToggle}
        onSubmit={onSubmit}
        typesChambre={typesChambre}
        equipements={equipements}
        loadingTypes={loadingTypes}
        loadingEquipments={loadingEquipments}
        isSubmitting={isSubmitting}
        onCancel={onClose}
        editingRoom={room}
        onRemoveExistingImage={onRemoveExistingImage}
      />
    </Modal>
  );
});

RoomModal.displayName = 'RoomModal';

export default RoomModal;