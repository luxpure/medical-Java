// src/components/hotel/CustomerManagement/Components/ClientModal/ClientModal.jsx
import React from 'react';
import { X, Mail, Phone, MapPin, User, CreditCard, Calendar } from 'lucide-react';

const ClientModal = ({ client, isOpen, onClose, loading }) => {
  console.log('client',client);
  if (!isOpen || !client) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifié';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* En-tête */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {client.prenom} {client.nom}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Contenu */}
        <div className="p-6 space-y-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              {/* Informations de contact */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations de Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-gray-900">{client.email || 'Non spécifié'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Téléphone</p>
                      <p className="text-gray-900">{client.telephone || 'Non spécifié'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informations personnelles */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations Personnelles</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Localisation</p>
                      <p className="text-gray-900">
                        {client.adresse || 'Non spécifié'} {client.pays && `, ${client.pays}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Date de naissance</p>
                      <p className="text-gray-900">{formatDate(client.date_naissance)}</p>
                    </div>
                  </div>
                  {client.cni && (
                    <div className="flex items-center space-x-3">
                      <User className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">CNI</p>
                        <p className="text-gray-900">{client.cni}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Statistiques */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistiques</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <CreditCard className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-500">Total dépensé</p>
                      <p className="text-lg font-semibold text-green-600">
                        {client.total_depense?.toLocaleString() || 0} DH
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <span className="text-sm font-bold">📊</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Nombre de réservations</p>
                      <p className="text-lg font-semibold text-blue-600">
                        {client.nb_reservations || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dernière réservation */}
              {client.reservations?.[0] && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Dernière Réservation</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">
                      Du {formatDate(client.reservations[0].date_debut)} au {formatDate(client.reservations[0].date_fin)}
                    </p>
                    {client.reservations[0].montant_total && (
                      <p className="text-sm text-gray-600 mt-1">
                        Montant: {client.reservations[0].montant_total} DH
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Pied de page */}
        <div className="flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientModal;