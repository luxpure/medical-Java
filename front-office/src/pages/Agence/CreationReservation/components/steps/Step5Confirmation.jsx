// components/steps/Step5Confirmation/Step5Confirmation.jsx

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FactureAPI } from '../../../../../api/Agence/facture.api';
import { 
  formatCurrency, 
  formatDate,
  calculateNights 
} from '../../../../../utils/helpers/reservationHelpers';
import { 
  CheckCircle, 
  Printer, 
  Download, 
  PlusCircle,
  User,
  Hotel,
  CreditCard,
  Bell,
  Check,
  Star,
  Loader2,
  AlertCircle
} from 'lucide-react';

const Step5Confirmation = ({ reservation, bookingData, updateReservation }) => {
  const navigate = useNavigate();
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [printingPDF, setPrintingPDF] = useState(false);
  
  const confirmationData = useMemo(() => {
    if (!reservation || !bookingData) return null;
    
    const nights = calculateNights(reservation.stay.checkIn, reservation.stay.checkOut);
    return {
      number: reservation.metadata.reference || `RES-${Date.now().toString(36).toUpperCase()}`,
      reservationId: reservation.metadata.reservationId,
      factureId: reservation.metadata.factureId, // ✅ Doit être présent
      numeroFacture: reservation.metadata.numeroFacture, // ✅ Doit être présent
      pdfUrl: reservation.metadata.pdfUrl,
      generatedAt: reservation.metadata.confirmationDate || new Date().toISOString(),
      client: {
        firstName: reservation.client.prenom,
        lastName: reservation.client.nom,
        email: reservation.client.email,
        phone: reservation.client.telephone,
        documentType: reservation.client.type_document,
        documentNumber: reservation.client.numero_document
      },
      stay: {
        checkIn: reservation.stay.checkIn,
        checkOut: reservation.stay.checkOut,
        nights,
        roomType: bookingData.room.type,
        adults: reservation.stay.adults,
        children: reservation.stay.children
      },
      services: reservation.services,
      pricing: {
        total: bookingData.pricing.totalTTC + (reservation.pricing.extrasTotal || 0),
        baseHT: bookingData.pricing.baseHT,
        taxes: bookingData.pricing.taxes,
        commissions: bookingData.pricing.commissions,
        repartition: bookingData.pricing.repartition,
        extras: reservation.pricing.extrasTotal
      },
      payment: reservation.payment || {},
      hotel: {
        name: bookingData.hotel.name,
        address: bookingData.hotel.address || "Adresse de l'hôtel",
        contact: bookingData.hotel.contact || "contact@hotel.com"
      }
    };
  }, [reservation, bookingData]);

  /**
   * ✅ TÉLÉCHARGER LA FACTURE PDF
   */
const handleDownloadInvoice = async () => {
  if (!confirmationData || !confirmationData.factureId) {
    alert('❌ Facture non disponible. Veuillez réessayer plus tard.');
    console.error('❌ Facture ID manquant:', confirmationData);
    return;
  }

  try {
    setDownloadingPDF(true);

    // ✅ CORRECTION: Récupérer le blob et créer un lien de téléchargement
    const blob = await FactureAPI.downloadFacture(confirmationData.factureId);

    // Créer une URL temporaire pour le blob
    const url = window.URL.createObjectURL(blob);

    // Créer un lien de téléchargement invisible
    const link = document.createElement('a');
    link.href = url;
    link.download = `facture-${confirmationData.numeroFacture || confirmationData.factureId}.pdf`;
    
    // Ajouter au DOM, cliquer, puis supprimer
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Nettoyer l'URL temporaire
    window.URL.revokeObjectURL(url);

  } catch (error) {
    console.error('❌ Erreur téléchargement facture:', error);
    
    const errorMessage = error.response?.data?.message || 
                        error.message || 
                        'Erreur lors du téléchargement de la facture';
    
    alert(`❌ ${errorMessage}\n\nVeuillez réessayer ou contacter le support.`);
  } finally {
    setDownloadingPDF(false);
  }
};

  /**
   * ✅ IMPRIMER LA FACTURE PDF (PAS LA PAGE WEB)
   */
  const handlePrintInvoice = async () => {
    if (!confirmationData || !confirmationData.factureId) {
      alert('❌ Facture non disponible pour impression.');
      return;
    }

    try {
      setPrintingPDF(true);
      // Télécharger le PDF
      const blob = await FactureAPI.downloadFacture(confirmationData.factureId);

      // Créer une URL temporaire
      const url = window.URL.createObjectURL(blob);

      // Ouvrir dans une nouvelle fenêtre pour impression
      const printWindow = window.open(url, '_blank');

      if (printWindow) {
        printWindow.onload = () => {
          // Attendre que le PDF soit chargé, puis lancer l'impression
          setTimeout(() => {
            printWindow.print();
            
            // Nettoyer après impression (optionnel)
            printWindow.onafterprint = () => {
              printWindow.close();
              window.URL.revokeObjectURL(url);
            };
          }, 500);
        };
      } else {
        alert('❌ Impossible d\'ouvrir la fenêtre d\'impression. Veuillez autoriser les pop-ups.');
        window.URL.revokeObjectURL(url);
      }

    } catch (error) {
      console.error('❌ Erreur impression facture:', error);
      alert('❌ Erreur lors de l\'impression de la facture.');
    } finally {
      setPrintingPDF(false);
    }
  };

  /**
   * ✅ NOUVELLE RÉSERVATION - NETTOYAGE COMPLET
   */
  const handleNewReservation = () => {
    const confirmMessage = 
      'Voulez-vous créer une nouvelle réservation ?\n\n' +
      'Toutes les données actuelles seront perdues.';

    if (window.confirm(confirmMessage)) {
      // Nettoyer le localStorage
      localStorage.removeItem('reservation_draft');
      localStorage.removeItem('searchParams');
      localStorage.removeItem('bookingData');
      
      // Réinitialiser l'état
      if (updateReservation) {
        updateReservation({ 
          metadata: { 
            status: 'draft',
            reservationId: null,
            factureId: null,
            numeroFacture: null,
            pdfUrl: null,
            reference: null,
            confirmationDate: null
          } 
        });
      }
      
      // Rediriger vers la recherche
      navigate('/agence/hotel-search', { 
        replace: true,
        state: null
      });
      
      // Forcer le rechargement complet
      setTimeout(() => {
        window.location.href = '/agence/hotel-search';
      }, 100);
    }
  };

  // Loading state
  if (!confirmationData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des données de confirmation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* ✅ DEBUG - Afficher un avertissement si facture manquante */}
      {!confirmationData.factureId && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-yellow-800">
                ⚠️ Facture en cours de génération
              </h3>
              <p className="text-yellow-600 text-sm mt-1">
                La facture sera disponible dans quelques instants. Veuillez rafraîchir la page si nécessaire.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ✅ HEADER */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Réservation Confirmée !</h1>
              <p className="text-green-100 mt-1">Votre réservation a été enregistrée avec succès</p>
            </div>
          </div>
          
          <div className="text-center bg-white/10 rounded-xl p-4 backdrop-blur-sm">
            <div className="text-sm text-green-100">N° de réservation</div>
            <div className="text-xl font-bold tracking-wider mt-1">{confirmationData.number}</div>
            {confirmationData.reservationId && (
              <div className="text-xs text-green-200 mt-1">ID: {confirmationData.reservationId}</div>
            )}
          </div>
        </div>
      </div>

      {/* ✅ NOTIFICATION EMAIL */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <Bell className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="font-medium text-blue-800">
              Confirmation envoyée à {confirmationData.client.email}
            </h3>
            <p className="text-blue-600 text-sm mt-1">
              Un email de confirmation a été envoyé au client avec tous les détails.
            </p>
          </div>
        </div>
      </div>

      {/* ✅ GRID D'INFORMATIONS (reste identique) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section Client */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <User className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800">Informations Client</h2>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Nom complet</span>
              <span className="font-medium">
                {confirmationData.client.firstName} {confirmationData.client.lastName}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Email</span>
              <span className="font-medium">{confirmationData.client.email}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Téléphone</span>
              <span className="font-medium">{confirmationData.client.phone}</span>
            </div>
            
            {confirmationData.client.documentNumber && (
              <div className="flex justify-between">
                <span className="text-gray-600">Document</span>
                <span className="font-medium">
                  {confirmationData.client.documentType}: {confirmationData.client.documentNumber}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Section Séjour */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Hotel className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800">Détails du Séjour</h2>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Hôtel</span>
              <span className="font-medium">{confirmationData.hotel.name}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Période</span>
              <span className="font-medium text-right">
                {formatDate(confirmationData.stay.checkIn)} → {formatDate(confirmationData.stay.checkOut)}
                <br />
                <span className="text-sm text-gray-500">
                  ({confirmationData.stay.nights} nuit{confirmationData.stay.nights > 1 ? 's' : ''})
                </span>
              </span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Chambre</span>
              <span className="font-medium">{confirmationData.stay.roomType}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">Personnes</span>
              <span className="font-medium">
                {confirmationData.stay.adults} adulte{confirmationData.stay.adults > 1 ? 's' : ''}, {' '}
                {confirmationData.stay.children} enfant{confirmationData.stay.children > 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Section Services */}
        {confirmationData.services.extras?.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 lg:col-span-2">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <Star className="w-5 h-5 text-yellow-600" />
              <h2 className="text-lg font-semibold text-gray-800">Services Inclus</h2>
            </div>
            
            <div className="space-y-2">
              {confirmationData.services.extras.map((extra, idx) => (
                <div key={idx} className="flex justify-between items-center py-2">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    <span>{extra.name}</span>
                    {extra.quantity > 1 && (
                      <span className="text-sm bg-gray-100 px-2 py-0.5 rounded">
                        ×{extra.quantity}
                      </span>
                    )}
                  </div>
                  <span className="font-medium">{formatCurrency(extra.price * extra.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section Paiement */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <CreditCard className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-800">Paiement</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Méthode</div>
              <div className="font-medium capitalize">
                {confirmationData.payment.paymentMethod || 'Stripe'}
              </div>
            </div>
            
            {confirmationData.payment.cardNumber && (
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Carte</div>
                <div className="font-medium">{confirmationData.payment.cardNumber}</div>
              </div>
            )}
            
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Statut</div>
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded text-sm">
                <CheckCircle className="w-3 h-3" />
                Payé
              </div>
            </div>
            
            <div className="md:col-span-3 pt-4 border-t border-gray-100">
              <div className="flex justify-between items-center">
                <div className="text-lg font-semibold text-gray-800">Montant total</div>
                <div className="text-2xl font-bold text-blue-700">
                  {formatCurrency(confirmationData.pricing.total)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ BOUTONS D'ACTION */}
      <div className="flex flex-wrap gap-3 justify-center pt-4">
        <button
          type="button"
          onClick={handleDownloadInvoice}
          disabled={downloadingPDF || !confirmationData.factureId}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
        >
          {downloadingPDF ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Téléchargement...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Télécharger Facture PDF
            </>
          )}
        </button>
        
        <button
          type="button"
          onClick={handlePrintInvoice}
          disabled={printingPDF || !confirmationData.factureId}
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {printingPDF ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Préparation...
            </>
          ) : (
            <>
              <Printer className="w-4 h-4" />
              Imprimer Facture
            </>
          )}
        </button>
        
        <button
          type="button"
          onClick={handleNewReservation}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all shadow-md"
        >
          <PlusCircle className="w-4 h-4" />
          Nouvelle Réservation
        </button>
      </div>

      {/* ✅ FOOTER */}
      <div className="text-center pt-6 border-t border-gray-200">
        <p className="text-sm text-gray-500">
          Cette confirmation a été générée le {formatDate(new Date())}
        </p>
        {confirmationData.numeroFacture && (
          <p className="text-xs text-gray-400 mt-1">
            N° Facture: {confirmationData.numeroFacture}
          </p>
        )}
      </div>
    </div>
  );
};

export default Step5Confirmation;