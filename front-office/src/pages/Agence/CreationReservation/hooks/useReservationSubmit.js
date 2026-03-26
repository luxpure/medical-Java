// src/hooks/useReservationSubmit.js

import { useState } from 'react';
import { ReservationAPI } from '../../../../api/Agence/reservationApi';
import { calculateNights } from '../../../../utils/helpers/reservationHelpers';

export const useReservationSubmit = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [reservationId, setReservationId] = useState(null);

  const prepareReservationData = (reservation, bookingData, paymentData) => {
    const nights = calculateNights(reservation.stay.checkIn, reservation.stay.checkOut);
    const pricing = bookingData.pricing;
    const totalAmount = pricing.totalTTC + (reservation.pricing.extrasTotal || 0);

    return {
      client: {
        prenom: reservation.client.prenom,
        nom: reservation.client.nom,
        email: reservation.client.email,
        telephone: reservation.client.telephone,
        nationalite: reservation.client.nationalite || 'MA',
        date_naissance: reservation.client.date_naissance || null,
        CNI: reservation.client.numero_document,
        type_document: reservation.client.type_document || 'CNI',
        preferences: JSON.stringify({
          special_requests: reservation.client.specialRequests || null
        }),
        notes: reservation.client.specialRequests || null
      },

      reservation: {
        chambre_id: reservation.stay.roomId,
        nombre_personnes: reservation.stay.adults + reservation.stay.children,
        nombre_nuits: nights,
        date_debut: reservation.stay.checkIn,
        date_fin: reservation.stay.checkOut,
        code_pays: reservation.client.nationalite || 'MA',
        prix_nuitee_ht: pricing.baseHT / nights,
        prix_nuitee_ttc: pricing.totalTTC / nights,
        montant_ht: pricing.repartition.total_avant_taxes,
        montant_tva: pricing.taxes.tva.montant,
        montant_ttc: totalAmount,
        montant_commission_plateforme: pricing.commissions.plateforme.montant,
        montant_commission_agence: pricing.commissions.agence.montant,
        montant_reversement_hotel: pricing.repartition.hotel_net,
        statut: 'confirmée_payée',
        mode_paiement: 'agence',
        date_confirmation: new Date().toISOString(),
        source_reservation: reservation.metadata.source || 'agence',
        notes: reservation.client.specialRequests || null,
        detail_calcul: JSON.stringify({
          decomposition: {
            prix_base_chambre: bookingData.room.pricePerNight,
            nombre_nuits: nights,
            nombre_personnes: reservation.stay.adults + reservation.stay.children,
            total_chambres_ht: pricing.baseHT,
            total_services_extras: reservation.pricing.extrasTotal,
          },
          taxes: pricing.taxes,
          commissions: pricing.commissions,
          repartition: pricing.repartition,
          extras: {
            total: reservation.pricing.extrasTotal,
            details: reservation.services.extras
          },
          montant_total_final: totalAmount,
          paiement: {
            methode: paymentData.paymentMethod || paymentData.payment_method || 'stripe',
            transaction_id: paymentData.transactionId || paymentData.transaction_id,
            montant_paye: totalAmount,
            date_paiement: paymentData.paymentDate || paymentData.payment_date
          }
        }),
        politique_paiement: 'paiement_total_avant_arrivee',
        services: reservation.services.extras.map(extra => ({
          service_id: extra.id,
          quantity: extra.quantity || 1,
          unit_price: extra.price,
          total_price: (extra.price * (extra.quantity || 1)),
        })),
      },

      services: reservation.services.extras.map(extra => ({
        service_id: extra.id,
        quantity: extra.quantity || 1,
        unit_price: extra.price,
        total_price: (extra.price * (extra.quantity || 1)),
        service_date: reservation.stay.checkIn,
        service_time: extra.time || null,
        status: 'confirmed',
        notes: extra.description || null
      })),

      facture: {
        nature: 'finale',
        version: 1,
        montant_total: totalAmount,
        montant_ht: pricing.repartition.total_avant_taxes,
        montant_tva: pricing.taxes.tva.montant,
        taux_tva: pricing.taxes.tva.taux,
        montant_taxe_sejour: pricing.taxes.sejour.montant,
        montant_frais_service: reservation.pricing.extrasTotal,
        montant_commission: pricing.commissions.total,
        taux_commission_plateforme: pricing.commissions.plateforme.valeur,
        taux_commission_agence: pricing.commissions.agence.valeur,
        montant_commission_agence: pricing.commissions.agence.montant,
        montant_reversé: pricing.repartition.hotel_net,
        currency: 'MAD',
        statut: 'payée',
        type_facture: 'agence',
        date_facture: new Date().toISOString(),
        detail_tarification: JSON.stringify({
          chambres: {
            type: bookingData.room.type,
            numero: bookingData.room.number,
            prix_unitaire: bookingData.room.pricePerNight,
            nombre_nuits: nights,
            total_ht: pricing.baseHT
          },
          services_additionnels: reservation.services.extras,
          resume_montants: {
            chambre_ht: pricing.baseHT,
            services_extras: reservation.pricing.extrasTotal,
            taxes: pricing.taxes.total,
            total_ttc: totalAmount
          },
          taxes_detaillees: pricing.taxes,
          commissions_detaillees: pricing.commissions,
          repartition_finale: pricing.repartition,
          methode_paiement: {
            type: paymentData.paymentMethod || paymentData.payment_method || 'stripe',
            transaction_id: paymentData.transactionId || paymentData.transaction_id,
            date: paymentData.paymentDate || paymentData.payment_date
          }
        }),
        notes: 'Réservation confirmée - Paiement par agence'
      },

      historique: [
        {
          action: 'calcul_prix',
          montant_avant: 0,
          montant_apres: pricing.baseHT,
          parametres_appliques: JSON.stringify({
            prix_nuit: bookingData.room.pricePerNight,
            nombre_nuits: nights,
            nombre_personnes: reservation.stay.adults + reservation.stay.children
          }),
          effectue_par: reservation.metadata.agentId || null
        },
        {
          action: 'application_tva',
          montant_avant: pricing.baseHT,
          montant_apres: pricing.baseHT + pricing.taxes.tva.montant,
          parametres_appliques: JSON.stringify({
            taux: pricing.taxes.tva.taux,
            base: pricing.baseHT,
            montant: pricing.taxes.tva.montant
          }),
          effectue_par: reservation.metadata.agentId || null
        },
        {
          action: 'application_taxe_sejour',
          montant_avant: pricing.baseHT + pricing.taxes.tva.montant,
          montant_apres: pricing.totalTTC,
          parametres_appliques: JSON.stringify({
            taux: pricing.taxes.sejour.taux,
            mode: pricing.taxes.sejour.mode,
            montant: pricing.taxes.sejour.montant
          }),
          effectue_par: reservation.metadata.agentId || null
        },
        {
          action: 'application_commission',
          montant_avant: pricing.totalTTC,
          montant_apres: pricing.repartition.hotel_net,
          parametres_appliques: JSON.stringify({
            commission_plateforme: pricing.commissions.plateforme,
            commission_agence: pricing.commissions.agence,
            total_commissions: pricing.commissions.total
          }),
          effectue_par: reservation.metadata.agentId || null
        }
      ],

      // ✅ CORRECTION PRINCIPALE ICI
      payment: {
        payment_intent_id: paymentData.paymentIntentId || paymentData.payment_intent_id || null,
        transaction_id: paymentData.transactionId || paymentData.transaction_id || paymentData.paymentIntentId,
        amount: totalAmount,
        currency: 'MAD',
        status: paymentData.status || 'succeeded',
        payment_method: paymentData.paymentMethod || paymentData.payment_method || 'stripe',
        payment_date: paymentData.paymentDate || paymentData.payment_date || new Date().toISOString(),
        stripe_metadata: paymentData.metadata || {}
      }
    };
  };

  // ✅ VALIDATION CORRIGÉE
  const validateReservationData = (data) => {
    const errors = [];

    if (!data.client.email) errors.push('Email client requis');
    if (!data.client.nom) errors.push('Nom client requis');
    if (!data.client.telephone) errors.push('Téléphone requis');
    if (!data.reservation.date_debut) errors.push('Date début requise');
    if (!data.reservation.date_fin) errors.push('Date fin requise');
    if (data.reservation.montant_ttc <= 0) errors.push('Montant invalide');
    
    // ✅ Vérifier payment_intent_id OU transaction_id
    if (!data.payment.payment_intent_id && !data.payment.transaction_id) {
      errors.push('Transaction ID manquant');
    }

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
  };

  const submitReservation = async (reservation, bookingData, paymentData) => {
    setLoading(true);
    setError(null);
    
    try {      
      const preparedData = prepareReservationData(reservation, bookingData, paymentData);
      validateReservationData(preparedData);
      const result = await ReservationAPI.createReservation(preparedData);

      setSuccess(true);
      setReservationId(result.data.reservation_id);
      
      localStorage.removeItem('reservation_draft');
      return result.data;

    } catch (err) {
      console.error('❌ Erreur complète:', err);
      const errorMsg = err.message || err.error || 'Erreur lors de la réservation';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetSubmit = () => {
    setError(null);
    setSuccess(false);
    setReservationId(null);
  };

  return { 
    submitReservation, 
    loading, 
    error, 
    success, 
    reservationId,
    resetSubmit
  };
};