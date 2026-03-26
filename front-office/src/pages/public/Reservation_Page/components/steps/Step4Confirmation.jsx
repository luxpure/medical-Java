// src/pages/ReservationPage/components/steps/Step4Confirmation.jsx

import React, { useState, useCallback } from 'react';
import { 
  CheckCircle, 
  Download, 
  Printer, 
  Mail, 
  Hotel, 
  CreditCard, 
  AlertCircle, 
  Calendar, 
  Users, 
  MapPin,
  Bed
} from 'lucide-react';
import { formatPrice } from '../../utils/priceCalculations';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FactureClientAPI } from '../../../../../api/public/factureClient.api';

/**
 * Step 4: Page de confirmation
 * ✅ Affiche un message différent selon le mode de paiement (en ligne vs à l'hôtel)
 * ✅ Téléchargement de facture fonctionnel
 */
const Step4Confirmation = ({
  paymentData,
  clientData,
  selectedRoom,
  hotel,
  searchParams
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  // 🆕 Déterminer le mode de paiement
  const isPayAtHotel = paymentData?.payment_mode === 'hotel' || 
                       paymentData?.payment_method === 'pay_at_hotel' ||
                       paymentData?.data?.payment_method === 'pay_at_hotel';

  // Extraire les données de confirmation
  const confirmationData = paymentData?.data || paymentData?.metadata || paymentData;

  // ✅ Guard: Vérifier que les données essentielles existent
  if (!confirmationData || !clientData || !selectedRoom) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 font-semibold">
          ⚠️ Données de confirmation manquantes
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Recharger la page
        </button>
      </div>
    );
  }

  // Formater les dates
  const checkInDate = new Date(searchParams.check_in);
  const checkOutDate = new Date(searchParams.check_out);

  /**
   * 📥 Télécharger la facture PDF
   */
  const handleDownloadInvoice = useCallback(async () => {
    if (!confirmationData?.facture_id) {
      alert('Facture non disponible pour le téléchargement');
      return;
    }

    setIsDownloading(true);

    try {
      
      const blob = await FactureClientAPI.downloadFacture(confirmationData.facture_id);

      // ✅ Vérifier que c'est un PDF valide
      if (blob.type !== 'application/pdf') {
        throw new Error('Le fichier téléchargé n\'est pas un PDF valide');
      }

      // Créer le lien de téléchargement
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `facture-${confirmationData.numero_facture || confirmationData.facture_id}.pdf`;
      
      // Télécharger
      document.body.appendChild(link);
      link.click();
      
      // ✅ Cleanup: nettoyer le DOM et la mémoire
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error('❌ Erreur téléchargement facture:', error);
      alert(`Erreur lors du téléchargement: ${error.message}`);
    } finally {
      setIsDownloading(false);
    }
  }, [confirmationData]);

  /**
   * 🖨️ Imprimer la facture (ouvrir dans nouvel onglet)
   */
  const handlePrintInvoice = useCallback(() => {
    if (!confirmationData?.pdf_url) {
      alert('URL de la facture non disponible');
      return;
    }

    try {
      window.open(confirmationData.pdf_url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('❌ Erreur ouverture facture:', error);
      alert('Impossible d\'ouvrir la facture');
    }
  }, [confirmationData]);


  return (
    <div className="space-y-8">
      {/* Header de confirmation */}
      <div className="text-center">
        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-6 ${
          isPayAtHotel ? 'bg-teal-100' : 'bg-green-100'
        }`}>
          <CheckCircle className={`h-12 w-12 ${
            isPayAtHotel ? 'text-teal-600' : 'text-green-600'
          }`} />
        </div>
        
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {isPayAtHotel ? 'Réservation confirmée !' : 'Paiement réussi !'}
        </h2>
        
        <p className="text-lg text-gray-600 mb-4">
          {isPayAtHotel 
            ? `Merci ${clientData.prenom}, votre réservation a été enregistrée avec succès`
            : `Merci ${clientData.prenom}, votre réservation est confirmée et payée`
          }
        </p>

        {confirmationData?.reference && (
          <div className="inline-flex items-center bg-gray-100 rounded-lg px-6 py-3">
            <span className="text-sm text-gray-600 mr-2">Numéro de confirmation:</span>
            <span className="text-lg font-bold text-gray-900">
              {confirmationData.reference}
            </span>
          </div>
        )}
      </div>

      {/* 🆕 Message selon le mode de paiement */}
      {isPayAtHotel ? (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-900 mb-2">
                Paiement à l'arrivée
              </h3>
              <p className="text-sm text-amber-800 mb-3">
                Le montant total de <strong>{formatPrice(confirmationData?.montant_total || selectedRoom.prix_total_ttc)}</strong> sera 
                à régler directement à l'hôtel lors de votre arrivée.
              </p>
              <ul className="space-y-1 text-sm text-amber-800">
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Présentez votre numéro de confirmation à la réception</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>Une pièce d'identité vous sera demandée à l'arrivée</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
          <div className="flex items-start space-x-3">
            <CreditCard className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-green-900 mb-2">
                Paiement effectué avec succès
              </h3>
              <p className="text-sm text-green-800 mb-2">
                Montant débité: <strong>{formatPrice(confirmationData?.montant_total || selectedRoom.prix_total_ttc)}</strong>
              </p>
              {confirmationData?.transaction_id && (
                <p className="text-xs text-green-700 mt-1">
                  ID de transaction: {confirmationData.transaction_id}
                </p>
              )}
              {paymentData?.receiptUrl && (
                <a 
                  href={paymentData.receiptUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-green-700 hover:text-green-800 underline mt-2 inline-block"
                >
                  Voir le reçu Stripe →
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Email de confirmation */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start space-x-3">
          <Mail className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">
              Email de confirmation envoyé
            </h3>
            <p className="text-sm text-blue-800">
              Un email récapitulatif a été envoyé à <strong>{clientData.email}</strong> avec 
              tous les détails de votre réservation{isPayAtHotel ? '' : ' et votre facture'}.
            </p>
          </div>
        </div>
      </div>

      {/* Détails de la réservation */}
      <div className="bg-white border-2 border-gray-200 rounded-xl p-6 space-y-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          Détails de votre séjour
        </h3>

        {/* Hôtel */}
        <div className="flex items-start space-x-4 pb-6 border-b border-gray-200">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Hotel className="h-6 w-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-1">{hotel.nom}</h4>
            <p className="text-sm text-gray-600 flex items-center">
              <MapPin className="h-4 w-4 mr-1" />
              {hotel.adresse || `${hotel.ville}, ${hotel.pays}`}
            </p>
            {hotel.telephone && (
              <p className="text-sm text-gray-600 mt-1">
                📞 {hotel.telephone}
              </p>
            )}
          </div>
        </div>

        {/* Dates */}
        <div className="flex items-start space-x-4 pb-6 border-b border-gray-200">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Calendar className="h-6 w-6 text-green-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Dates du séjour</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600 mb-1">Arrivée</p>
                <p className="font-medium text-gray-900">
                  {format(checkInDate, 'EEEE d MMMM yyyy', { locale: fr })}
                </p>
                <p className="text-xs text-gray-500 mt-1">À partir de 14h00</p>
              </div>
              <div>
                <p className="text-gray-600 mb-1">Départ</p>
                <p className="font-medium text-gray-900">
                  {format(checkOutDate, 'EEEE d MMMM yyyy', { locale: fr })}
                </p>
                <p className="text-xs text-gray-500 mt-1">Jusqu'à 12h00</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-3">
              <strong>{selectedRoom.nights || 1}</strong> nuit{(selectedRoom.nights || 1) > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Chambre */}
        <div className="flex items-start space-x-4 pb-6 border-b border-gray-200">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Bed className="h-6 w-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900 mb-2">Chambre réservée</h4>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="font-medium text-gray-900 mb-1">
                {selectedRoom.nom_chambre || selectedRoom.type_chambre?.nom || 'Chambre Standard'}
              </p>
              {selectedRoom.numero_chambre && (
                <p className="text-sm text-gray-600 mb-2">Chambre n°{selectedRoom.numero_chambre}</p>
              )}
              <div className="flex items-center text-sm text-gray-600">
                <Users className="h-4 w-4 mr-2" />
                <span>{searchParams.adults} adulte(s)</span>
                {searchParams.children > 0 && (
                  <span className="ml-2">, {searchParams.children} enfant(s)</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Client */}
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">Informations du client</h4>
          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
            <p>
              <span className="text-gray-600">Nom complet:</span>{' '}
              <span className="font-medium text-gray-900">
                {clientData.prenom} {clientData.nom}
              </span>
            </p>
            <p>
              <span className="text-gray-600">Email:</span>{' '}
              <span className="font-medium text-gray-900">{clientData.email}</span>
            </p>
            <p>
              <span className="text-gray-600">Téléphone:</span>{' '}
              <span className="font-medium text-gray-900">{clientData.telephone}</span>
            </p>
            {clientData.pays && (
              <p>
                <span className="text-gray-600">Pays:</span>{' '}
                <span className="font-medium text-gray-900">{clientData.pays}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ✅ Actions sur la facture (seulement si facture disponible) */}
      {confirmationData?.facture_id && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Télécharger */}
          <button
            onClick={handleDownloadInvoice}
            disabled={isDownloading}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Télécharger la facture PDF"
          >
            {isDownloading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                <span>Téléchargement...</span>
              </>
            ) : (
              <>
                <Download className="h-5 w-5" />
                <span>Télécharger {isPayAtHotel ? 'Confirmation' : 'Facture'}</span>
              </>
            )}
          </button>

          {/* Imprimer */}
          {confirmationData?.pdf_url && (
            <button
              onClick={handlePrintInvoice}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              aria-label="Imprimer la facture"
            >
              <Printer className="h-5 w-5" />
              <span>Imprimer</span>
            </button>
          )}
        </div>
      )}

      {/* Informations supplémentaires */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
        <h4 className="font-semibold text-gray-900 mb-3">Informations pratiques</h4>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>L'heure d'arrivée est à partir de 14h00</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>L'heure de départ est jusqu'à 12h00</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>
              {isPayAtHotel 
                ? 'N\'oubliez pas d\'apporter une pièce d\'identité et un moyen de paiement'
                : 'Votre paiement a été effectué, présentez simplement votre confirmation à l\'arrivée'
              }
            </span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Pour toute question, contactez directement l'hôtel{hotel.telephone ? ` au ${hotel.telephone}` : ''}</span>
          </li>
          {isPayAtHotel && (
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span className="font-medium text-amber-700">
                Montant à régler à l'arrivée: {formatPrice(confirmationData?.montant_total || selectedRoom.prix_total_ttc)}
              </span>
            </li>
          )}
        </ul>
      </div>

      {/* Bouton retour */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => window.location.href = '/'}
          className="flex-1 bg-gradient-to-r from-blue-600 to-teal-600 text-white py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center"
        >
          <span>Retour à l'accueil</span>
        </button>
        
        {hotel?.slug && (
          <button
            onClick={() => window.location.href = `/hotels/${hotel.slug}`}
            className="flex-1 bg-white border-2 border-gray-300 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center"
          >
            <span>Voir l'hôtel</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Step4Confirmation;