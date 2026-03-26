import { User, Mail, Phone, CheckCircle, CreditCard, Calendar, MapPin, Globe } from 'lucide-react';

/**
 * 👤 Section Informations Client
 * Avec switch Nouveau/Existant et recherche dynamique
 */
const ClientInformationSection = ({
  clientType,
  formData,
  errors,
  searchTerm,
  isSearching,
  clientsResults,
  selectedExistingClient,
  onClientTypeChange,
  onInputChange,
  onSearchTermChange,
  onSelectClient
}) => {
  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl md:rounded-2xl p-4 md:p-6">
      <div className="flex items-center justify-between mb-3 md:mb-4">
        <h3 className="text-lg md:text-xl font-bold text-gray-900 flex items-center gap-2">
          <User className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
          Informations client
        </h3>
        
        {/* Switch Nouveau / Existant */}
        <div className="flex bg-gray-200 p-0.5 md:p-1 rounded-lg">
          <button
            type="button"
            onClick={() => onClientTypeChange('new')}
            className={`px-2 md:px-3 py-1 rounded-md text-xs md:text-sm font-medium transition-all ${
              clientType === 'new' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600'
            }`}
          >
            Nouveau
          </button>
          <button
            type="button"
            onClick={() => onClientTypeChange('existing')}
            className={`px-2 md:px-3 py-1 rounded-md text-xs md:text-sm font-medium transition-all ${
              clientType === 'existing' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600'
            }`}
          >
            Existant
          </button>
        </div>
      </div>

      {clientType === 'new' ? (
        <NewClientForm formData={formData} errors={errors} onInputChange={onInputChange} />
      ) : (
        <ExistingClientSearch
          searchTerm={searchTerm}
          isSearching={isSearching}
          clientsResults={clientsResults}
          selectedExistingClient={selectedExistingClient}
          onSearchTermChange={onSearchTermChange}
          onSelectClient={onSelectClient}
        />
      )}
    </div>
  );
};

/**
 * 📝 Formulaire Nouveau Client
 */
const NewClientForm = ({ formData, errors, onInputChange }) => {
  console.log('formdtata:',formData);
  // Calculer la date max pour date de naissance (aujourd'hui)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-3 md:space-y-4 animate-in fade-in duration-300">
      {/* Nom & Prénom */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <div>
          <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1">
            Nom *
          </label>
          <input
            type="text"
            name="nom"
            value={formData.nom}
            onChange={onInputChange}
            className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-xl text-sm md:text-base transition-all ${
              errors.nom ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            }`}
            placeholder="Nom"
          />
          {errors.nom && (
            <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.nom}
            </p>
          )}
        </div>
        <div>
          <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1">
            Prénom *
          </label>
          <input
            type="text"
            name="prenom"
            value={formData.prenom}
            onChange={onInputChange}
            className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-xl text-sm md:text-base transition-all ${
              errors.prenom ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            }`}
            placeholder="Prénom"
          />
          {errors.prenom && (
            <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.prenom}
            </p>
          )}
        </div>
      </div>

      {/* Email & Téléphone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div>
          <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <Mail className="h-3 w-3 md:h-4 md:w-4 text-blue-600" />
            Email *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={onInputChange}
            className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-xl text-sm md:text-base transition-all ${
              errors.email ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            }`}
            placeholder="email@example.com"
          />
          {errors.email && (
            <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <Phone className="h-3 w-3 md:h-4 md:w-4 text-blue-600" />
            Téléphone *
          </label>
          <input
            type="tel"
            name="telephone"
            value={formData.telephone}
            onChange={onInputChange}
            className={`w-full px-3 py-2 md:px-4 md:py-3 border-2 rounded-xl text-sm md:text-base transition-all ${
              errors.telephone ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
            }`}
            placeholder="0612345678"
          />
          {errors.telephone && (
            <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errors.telephone}
            </p>
          )}
        </div>
      </div>

      {/* CNI/Passeport & Date de naissance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div>
          <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <CreditCard className="h-3 w-3 md:h-4 md:w-4 text-blue-600" />
            CNI/Passeport
          </label>
          <input
            type="text"
            name="CNI"
            value={formData.CNI || ''}
            onChange={onInputChange}
            className="w-full px-3 py-2 md:px-4 md:py-3 border-2 border-gray-200 rounded-xl text-sm md:text-base transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            placeholder="Numéro CNI ou Passeport"
          />
        </div>

        <div>
          <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <Calendar className="h-3 w-3 md:h-4 md:w-4 text-blue-600" />
            Date de naissance
          </label>
          <input
            type="date"
            name="date_naissance"
            max={today}
            value={formData.date_naissance || ''}
            onChange={onInputChange}
            className="w-full px-3 py-2 md:px-4 md:py-3 border-2 border-gray-200 rounded-xl text-sm md:text-base transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </div>
      </div>

      {/* Ville & Pays */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div>
          <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <MapPin className="h-3 w-3 md:h-4 md:w-4 text-blue-600" />
            Ville
          </label>
          <input
            type="text"
            name="ville"
            value={formData.ville || ''}
            onChange={onInputChange}
            className="w-full px-3 py-2 md:px-4 md:py-3 border-2 border-gray-200 rounded-xl text-sm md:text-base transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            placeholder="Ville"
          />
        </div>

        <div>
          <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
            <Globe className="h-3 w-3 md:h-4 md:w-4 text-blue-600" />
            Pays
          </label>
          <input
            type="text"
            name="pays"
            value={formData.pays || ''}
            onChange={onInputChange}
            className="w-full px-3 py-2 md:px-4 md:py-3 border-2 border-gray-200 rounded-xl text-sm md:text-base transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            placeholder="Pays"
          />
        </div>
      </div>

      {/* Adresse */}
      <div>
        <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
          <MapPin className="h-3 w-3 md:h-4 md:w-4 text-blue-600" />
          Adresse
        </label>
        <input
          type="text"
          name="adresse"
          value={formData.adresse || ''}
          onChange={onInputChange}
          className="w-full px-3 py-2 md:px-4 md:py-3 border-2 border-gray-200 rounded-xl text-sm md:text-base transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          placeholder="Adresse complète"
        />
      </div>
    </div>
  );
};

/**
 * 🔍 Recherche Client Existant
 */
const ExistingClientSearch = ({
  searchTerm,
  isSearching,
  clientsResults,
  selectedExistingClient,
  onSearchTermChange,
  onSelectClient
}) => (
  <div className="space-y-3 md:space-y-4 animate-in fade-in duration-300">
    <div className="relative">
      <input
        type="text"
        placeholder="Rechercher par nom ou email..."
        value={searchTerm}
        onChange={(e) => onSearchTermChange(e.target.value)}
        className="w-full px-3 py-2 md:px-4 md:py-3 pl-8 md:pl-10 border-2 border-blue-100 rounded-xl focus:border-blue-500 outline-none text-sm md:text-base transition-all focus:ring-2 focus:ring-blue-200"
      />
      <User className="absolute left-2 md:left-3 top-2 md:top-2.5 h-4 w-4 md:h-5 md:w-5 text-gray-400" />
      {searchTerm && (
        <button
          type="button"
          onClick={() => onSearchTermChange('')}
          className="absolute right-2 md:right-3 top-2 md:top-2.5 text-gray-400 hover:text-gray-600"
        >
          <svg className="h-4 w-4 md:h-5 md:w-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </button>
      )}
    </div>

    <div className="max-h-[150px] md:max-h-[200px] overflow-y-auto border-2 border-gray-200 rounded-xl bg-white custom-scrollbar">
      {isSearching ? (
        <div className="p-4 md:p-6 text-center text-gray-500">
          <div className="animate-spin h-6 w-6 md:h-8 md:w-8 border-3 border-blue-600 border-t-transparent rounded-full mx-auto mb-3"></div>
          <span className="text-xs md:text-sm font-medium">Recherche en cours...</span>
        </div>
      ) : clientsResults.length > 0 ? (
        clientsResults.map(client => (
          <div
            key={client.id}
            onClick={() => onSelectClient(client)}
            className={`
              p-3 md:p-4 border-b last:border-0 cursor-pointer transition-all
              ${selectedExistingClient?.id === client.id 
                ? 'bg-blue-50 border-l-4 border-l-blue-600' 
                : 'hover:bg-blue-50/50'
              }
            `}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="font-bold text-gray-900 text-sm md:text-base truncate">
                  {client.nom} {client.prenom}
                </div>
                <div className="text-[10px] md:text-xs text-gray-500 mt-0.5">
                  <div className="flex items-center gap-1 truncate">
                    <Mail className="h-3 w-3 flex-shrink-0" />
                    {client.email}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Phone className="h-3 w-3 flex-shrink-0" />
                    {client.telephone}
                  </div>
                </div>
              </div>
              {selectedExistingClient?.id === client.id && (
                <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0" />
              )}
            </div>
          </div>
        ))
      ) : searchTerm.length >= 2 ? (
        <div className="p-4 md:p-6 text-center text-gray-500">
          <svg className="h-10 w-10 md:h-12 md:w-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-xs md:text-sm font-medium">Aucun client trouvé</p>
          <p className="text-[10px] md:text-xs text-gray-400 mt-1">Essayez un autre terme de recherche</p>
        </div>
      ) : (
        <div className="p-4 md:p-6 text-center text-gray-500">
          <svg className="h-10 w-10 md:h-12 md:w-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-xs md:text-sm font-medium">Tapez au moins 2 caractères</p>
          <p className="text-[10px] md:text-xs text-gray-400 mt-1">pour commencer la recherche</p>
        </div>
      )}
    </div>
    
    {selectedExistingClient && (
      <div className="p-2 md:p-3 bg-green-50 border-2 border-green-200 rounded-xl flex items-center gap-2 animate-in fade-in duration-300">
        <CheckCircle className="h-4 w-4 md:h-5 md:w-5 text-green-600 flex-shrink-0" />
        <span className="text-xs md:text-sm text-green-700 font-medium">
          Client sélectionné : <strong>{selectedExistingClient.nom} {selectedExistingClient.prenom}</strong>
        </span>
      </div>
    )}

    {/* Style scrollbar */}
    <style jsx>{`
      .custom-scrollbar::-webkit-scrollbar {
        width: 6px;
      }
      .custom-scrollbar::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 10px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 10px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
      }
    `}</style>
  </div>
);

// Display Names
ClientInformationSection.displayName = 'ClientInformationSection';
NewClientForm.displayName = 'NewClientForm';
ExistingClientSearch.displayName = 'ExistingClientSearch';

export default ClientInformationSection;