// components/ReservationModal.jsx
import React, { memo } from 'react';
import { Search, Calendar, Users, Bed, Filter, Loader } from 'lucide-react';
import Modal from '../../../../components/common/UI/Modal';
import { useReservationModal } from '../hooks/useReservationModal';

// ==================== SOUS-COMPOSANTS ====================

const SearchStep = memo(({ 
  searchCriteria, 
  updateCriteria, 
  roomTypes, 
  loading, 
  onSearch, 
  availableRooms, 
  selectedRoom, 
  onRoomSelect, 
  onNext, 
  onCancel,
  canProceed,
  today 
}) => (
  <div className="space-y-6">
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
      <div className="flex items-center mb-4">
        <Search className="h-5 w-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-gray-900">
          Critères de recherche
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="h-4 w-4 inline mr-1" />
            Date d'arrivée *
          </label>
          <input
            type="date"
            min={today}
            value={searchCriteria.dateArrivee}
            onChange={(e) => updateCriteria('dateArrivee', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="h-4 w-4 inline mr-1" />
            Date de départ *
          </label>
          <input
            type="date"
            min={searchCriteria.dateArrivee || today}
            value={searchCriteria.dateDepart}
            onChange={(e) => updateCriteria('dateDepart', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Users className="h-4 w-4 inline mr-1" />
            Nombre de personnes
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={searchCriteria.nombrePersonnes}
            onChange={(e) => updateCriteria('nombrePersonnes', parseInt(e.target.value) || 1)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Bed className="h-4 w-4 inline mr-1" />
            Type de chambre
          </label>
          <select
            value={searchCriteria.typeChambre}
            onChange={(e) => updateCriteria('typeChambre', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tous les types</option>
            {roomTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.nom}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Filter className="h-4 w-4 inline mr-1" />
            Budget max/nuit (MAD)
          </label>
          <input
            type="number"
            placeholder="Optionnel"
            value={searchCriteria.budgetMax}
            onChange={(e) => updateCriteria('budgetMax', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={onSearch}
          disabled={loading || !searchCriteria.dateArrivee || !searchCriteria.dateDepart}
          className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-semibold"
        >
          {loading ? (
            <>
              <Loader className="animate-spin h-5 w-5 mr-2" />
              Recherche en cours...
            </>
          ) : (
            <>
              <Search className="h-5 w-5 mr-2" />
              Rechercher
            </>
          )}
        </button>
      </div>
    </div>

    {availableRooms.length > 0 && (
      <div>
        <h4 className="font-semibold text-gray-900 mb-4">
          {availableRooms.length} chambre(s) disponible(s)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
          {availableRooms.map((room) => {
            const mainImage = room.images?.find(img => img.is_principale === 1);

            return (
              <div
                key={room.chambre_id}
                onClick={() => onRoomSelect(room)}
                className={`border-2 rounded-lg cursor-pointer transition-all ${
                  selectedRoom?.chambre_id === room.chambre_id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                {mainImage && (
                  <img
                    src={`${import.meta.env.VITE_STORAGE_URL}/${mainImage.path}`}
                    alt={`Chambre ${room.numero_chambre}`}
                    className="h-40 w-full object-cover rounded-t-lg"
                  />
                )}

                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h5 className="font-semibold text-gray-900">
                        Chambre {room.numero_chambre}
                      </h5>
                      <p className="text-sm text-gray-600">
                        {room.type_chambre?.nom}
                      </p>
                    </div>

                    <span className="text-lg font-bold text-blue-600">
                      {room.prix.base_ht} MAD / nuit
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
                    <span className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {room.capacite} pers.
                    </span>
                    <span>{room.nights} nuit(s)</span>
                  </div>

                  {selectedRoom?.chambre_id === room.chambre_id && (
                    <div className="mt-3 pt-3 border-t border-blue-200">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total TTC</span>
                        <span className="font-semibold text-blue-600">
                          {room.prix.total_ttc} MAD
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    )}

    <div className="flex justify-between pt-4 border-t">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
      >
        Annuler
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={!canProceed}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        Continuer
      </button>
    </div>
  </div>
));

SearchStep.displayName = 'SearchStep';

const ClientStep = memo(({ 
  selectedRoom, 
  searchCriteria, 
  newReservation, 
  onClientFieldChange, 
  notes, 
  onNotesChange, 
  onBack, 
  onNext, 
  canProceed,
  isEditMode,
  today 
}) => (
  <div className="space-y-6">
    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
      <h4 className="font-medium text-blue-900 mb-2">
        {isEditMode ? 'Chambre actuelle' : 'Chambre sélectionnée'}
      </h4>
      
      <div className="flex justify-between items-center">
        <div>
          <p className="text-blue-800">
            Chambre {selectedRoom?.numero_chambre} - {selectedRoom?.type_chambre?.nom || selectedRoom?.type_chambre}
          </p>
          <p className="text-sm text-blue-700">
            Du {new Date(searchCriteria.dateArrivee).toLocaleDateString('fr-FR')} au {new Date(searchCriteria.dateDepart).toLocaleDateString('fr-FR')}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-blue-700">{selectedRoom?.nights} nuit(s)</p>
          <p className="font-bold text-blue-900">
            {selectedRoom?.prix_nuitee || selectedRoom?.prix_nuitee_ht} MAD
          </p>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {['nom', 'prenom', 'email', 'telephone', 'CNI', 'date_naissance', 'ville', 'pays'].map(field => (
        <div key={field}>
          <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
            {field.replace('_', ' ')} {['nom', 'prenom', 'email', 'telephone'].includes(field) && '*'}
          </label>
          <input
            type={field === 'email' ? 'email' : field === 'date_naissance' ? 'date' : field === 'telephone' ? 'tel' : 'text'}
            max={field === 'date_naissance' ? today : undefined}
            value={newReservation.client[field]}
            onChange={(e) => onClientFieldChange(field, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            required={['nom', 'prenom', 'email', 'telephone'].includes(field)}
          />
        </div>
      ))}

      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
        <input
          type="text"
          value={newReservation.client.adresse}
          onChange={(e) => onClientFieldChange('adresse', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Demandes spéciales..."
        />
      </div>
    </div>

    <div className="flex justify-between pt-4 border-t">
      <button
        type="button"
        onClick={onBack}
        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
      >
        {isEditMode ? 'Annuler' : 'Retour'}
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={!canProceed}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        Continuer
      </button>
    </div>
  </div>
));

ClientStep.displayName = 'ClientStep';

const ConfirmationStep = memo(({ 
  selectedRoom, 
  searchCriteria, 
  newReservation, 
  isEditMode, 
  onBack, 
  onSubmit 
}) => (
  <form onSubmit={onSubmit} className="space-y-6">
    <div className={`${isEditMode ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'} border rounded-lg p-6`}>
      <h4 className={`font-semibold ${isEditMode ? 'text-orange-900' : 'text-green-900'} mb-4`}>
        {isEditMode ? '✏️ Confirmer les modifications' : 'Récapitulatif'}
      </h4>
      
      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-700">Chambre:</span>
          <span className="font-medium">
            {selectedRoom?.numero_chambre} - {selectedRoom?.type_chambre?.nom || selectedRoom?.type_chambre}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">Client:</span>
          <span className="font-medium">
            {newReservation.client.prenom} {newReservation.client.nom}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">Période:</span>
          <span className="font-medium">
            {new Date(searchCriteria.dateArrivee).toLocaleDateString('fr-FR')} - {new Date(searchCriteria.dateDepart).toLocaleDateString('fr-FR')}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">Durée:</span>
          <span className="font-medium">{selectedRoom?.nights} nuit(s)</span>
        </div>
        <div className={`flex justify-between pt-3 border-t ${isEditMode ? 'border-orange-300' : 'border-green-300'}`}>
          <span className="text-gray-900 font-semibold">Total:</span>
          <span className={`text-lg font-bold ${isEditMode ? 'text-orange-900' : 'text-green-900'}`}>
            {selectedRoom?.prix?.total_ttc || selectedRoom?.prix_nuitee_ht} MAD
          </span>
        </div>
      </div>
    </div>

    <div className="flex justify-between">
      <button
        type="button"
        onClick={onBack}
        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
      >
        Retour
      </button>
      <button
        type="submit"
        className={`px-6 py-2 ${isEditMode ? 'bg-orange-600 hover:bg-orange-700' : 'bg-green-600 hover:bg-green-700'} text-white rounded-lg font-semibold`}
      >
        {isEditMode ? '✏️ Enregistrer' : 'Confirmer'}
      </button>
    </div>
  </form>
));

ConfirmationStep.displayName = 'ConfirmationStep';

// ==================== COMPOSANT PRINCIPAL ====================

const ReservationModal = memo(({
  onClose,
  onSubmit,
  editingReservation,
  newReservation,
  updateClientField
}) => {
  const {
    step,
    loading,
    loadingTypes,
    searchCriteria,
    availableRooms,
    selectedRoom,
    notes,
    roomTypes,
    isEditMode,
    today,
    updateCriteria,
    searchAvailableRooms,
    handleRoomSelection,
    handleNotesChange,
    goToStep,
    canProceedToStep2,
    canProceedToStep3,
    buildReservationData,
  } = useReservationModal(editingReservation, newReservation);
  const handleSubmit = (e) => {
    e.preventDefault();
    const reservationData = buildReservationData();
    
    if (!reservationData.chambre_id) {
      return;
    }
    
    onSubmit(reservationData);
  };

  const getTitle = () => {
    if (isEditMode) return "✏️ Modifier la réservation";
    switch (step) {
      case 1: return "Rechercher une chambre";
      case 2: return "Informations du client";
      case 3: return "Confirmer la réservation";
      default: return "";
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={getTitle()}
      size="xl"
    >
      {!isEditMode && step === 1 && (
        <SearchStep
          searchCriteria={searchCriteria}
          updateCriteria={updateCriteria}
          roomTypes={roomTypes}
          loading={loading}
          onSearch={searchAvailableRooms}
          availableRooms={availableRooms}
          selectedRoom={selectedRoom}
          onRoomSelect={handleRoomSelection}
          onNext={() => goToStep(2)}
          onCancel={onClose}
          canProceed={canProceedToStep2}
          today={today}
        />
      )}

      {step === 2 && (
        <ClientStep
          selectedRoom={selectedRoom}
          searchCriteria={searchCriteria}
          newReservation={newReservation}
          onClientFieldChange={updateClientField}
          notes={notes}
          onNotesChange={handleNotesChange}
          onBack={() => isEditMode ? onClose() : goToStep(1)}
          onNext={() => goToStep(3)}
          canProceed={canProceedToStep3}
          isEditMode={isEditMode}
          today={today}
        />
      )}

      {step === 3 && (
        <ConfirmationStep
          selectedRoom={selectedRoom}
          searchCriteria={searchCriteria}
          newReservation={newReservation}
          isEditMode={isEditMode}
          onBack={() => goToStep(2)}
          onSubmit={handleSubmit}
        />
      )}
    </Modal>
  );
});

ReservationModal.displayName = 'ReservationModal';
export default ReservationModal;