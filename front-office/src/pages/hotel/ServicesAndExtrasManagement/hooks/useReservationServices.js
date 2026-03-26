// hooks/useReservationServices.js

import { useState, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import { serviceAndExtrasHotel } from "../../../../api/hotel/serviceAndExtrasHotel.api";

/**
 * Hook pour la gestion des réservations de services.
 * Suit EXACTEMENT la même logique que useServices pour la pagination.
 */
const useReservationServices = () => {

  // ── STATES ─────────────────────────────────────────────────
  const [reservations,       setReservations]       = useState([]);
  const [activeReservations, setActiveReservations] = useState([]);
  const [selectedReservation,setSelectedReservation]= useState(null);
  const [staffList,          setStaffList]          = useState([]);
  const [loading,            setLoading]            = useState(false);
  const [error,              setError]              = useState(null);
  const [pagination,         setPagination]         = useState({
    current_page: 1,
    per_page:     15,
    total:        0,
    last_page:    1,
  });

  // ── REF : derniers paramètres pour rechargements post-action ──
  const lastFiltersRef = useRef({ page: 1, per_page: 15 });

  // ── RÉSERVATIONS D'HÉBERGEMENT ACTIVES ─────────────────────
  const loadActiveReservations = useCallback(async () => {
    try {
      const response = await serviceAndExtrasHotel.getActiveReservations();
      setActiveReservations(response.data || []);
      return response.data;
    } catch (err) {
      console.error("Erreur chargement réservations actives:", err);
      return [];
    }
  }, []);

  // ── CHARGER LA LISTE ────────────────────────────────────────
  /**
   * ✅ IDENTIQUE À useServices.loadServices
   * Lecture : response.data.data (tableau), response.data.current_page, etc.
   */
  const loadReservations = useCallback(async (filters = {}) => {
    // Fusionner avec derniers filtres connus
    const params = { ...lastFiltersRef.current, ...filters };
    lastFiltersRef.current = params;

    setLoading(true);
    setError(null);
    try {
      const response = await serviceAndExtrasHotel.getReservations(params);
      console.log('response.data:', response.data);
      console.log('response.data.data:', response.data?.data);
      console.log('response.data.current_page:', response.data?.current_page);
      // ✅ MÊME LOGIQUE QUE useServices
      const reservationsData = response.data?.data || response.data || [];
      const paginationData = {
        current_page: response.data?.current_page || 1,
        per_page:     response.data?.per_page     || 15,
        total:        response.data?.total        || reservationsData.length,
        last_page:    response.data?.last_page    || 1,
      };
      
      setReservations(Array.isArray(reservationsData) ? reservationsData : []);
      setPagination(paginationData);
      
      return reservationsData;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors du chargement des réservations";
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── CRÉER UNE RÉSERVATION ───────────────────────────────────
  const createReservation = useCallback(async (data) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.createReservation(data);
      toast.success(response.message || "Réservation créée avec succès");
      
      // ✅ Recharger avec derniers filtres/page
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de la création";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  // ── DÉTAILS D'UNE RÉSERVATION ───────────────────────────────
  const loadReservationDetails = useCallback(async (reservationId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await serviceAndExtrasHotel.getReservationDetails(reservationId);
      setSelectedReservation(response.data);
      return response.data;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors du chargement de la réservation";
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── PERSONNEL ───────────────────────────────────────────────
  /*const loadStaffList = useCallback(async () => {
    try {
      const response = await serviceAndExtrasHotel.getAvailableStaff();
      setStaffList(response.data || []);
      return response.data;
    } catch (err) {
      console.error("Erreur chargement personnel:", err);
      setStaffList([]);
      return [];
    }
  }, []);*/

  // ── WORKFLOW STATUTS ────────────────────────────────────────

  const startReservation = useCallback(async (reservationId) => {
    const res = reservations.find(r => r.id === reservationId);
    if (res && res.status === 'start') {
      toast.info("Ce service est déjà marqué comme en cours.");
      return;
    }
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.startReservation(reservationId);
      toast.success(response.message || "Service démarré");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors du démarrage";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  const closeReservation = useCallback(async (reservationId) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.closeReservation(reservationId);
      toast.success(response.message || "Service clôturé");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de la clôture";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  const confirmReservation = useCallback(async (reservationId) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.confirmReservation(reservationId);
      toast.success(response.message || "Réservation confirmée");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de la confirmation";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  const cancelReservation = useCallback(async (reservationId, data = {}) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.cancelReservation(reservationId, data);
      toast.success(response.message || "Réservation annulée");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de l'annulation";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  const completeReservation = useCallback(async (reservationId) => {
    const res = reservations.find(r => r.id === reservationId);
      if (res && res.status === 'completed') {
        toast.info("Ce service est déjà marqué comme terminé.");
        return;
      }
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.completeReservation(reservationId);
      toast.success(response.message || "Service complété");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de la complétion";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  // ── PAIEMENTS ───────────────────────────────────────────────

  const updatePayment = useCallback(async (reservationId, paymentData) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.updatePayment(reservationId, paymentData);
      toast.success(response.message || "Paiement mis à jour");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de la mise à jour du paiement";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  const payerService = useCallback(async (reservationId, paymentData) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.payerService(reservationId, paymentData);
      toast.success("Paiement enregistré et facture générée !");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors du paiement";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  const factureALaChambre = useCallback(async (reservationId) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.factureALaChambre(reservationId);
      toast.success("Service ajouté à la facture de la chambre !");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de la facturation";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  const chargeToRoom = useCallback(async (reservationId) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.factureALaChambre(reservationId);
      toast.success(response.message || "Facturé à la chambre");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de la facturation";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  const downloadFactureService = useCallback(async (reservationId) => {
    try {
      await serviceAndExtrasHotel.downloadFactureService(reservationId);
      toast.success("Facture téléchargée !");
    } catch (err) {
      toast.error("Erreur lors du téléchargement");
      throw err;
    }
  }, []);

  const applyDiscount = useCallback(async (reservationId, discountData) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.applyDiscount(reservationId, discountData);
      toast.success(response.message || "Réduction appliquée");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de l'application de la réduction";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);

  // ── ASSIGNATION ─────────────────────────────────────────────
  /*const assignStaff = useCallback(async (reservationId, staffId) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.assignStaff(reservationId, { staff_id: staffId });
      toast.success(response.message || "Personnel assigné");
      
      await loadReservations(lastFiltersRef.current);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors de l'assignation";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadReservations]);*/

  // ── HISTORIQUE ──────────────────────────────────────────────
  const loadReservationHistory = useCallback(async (reservationId) => {
    setLoading(true);
    try {
      const response = await serviceAndExtrasHotel.getReservationHistory(reservationId);
      return response.data || response;
    } catch (err) {
      const msg = err.response?.data?.message || "Erreur lors du chargement de l'historique";
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── RETURN ──────────────────────────────────────────────────
  return {
    // States
    reservations,
    activeReservations,
    staffList,
    selectedReservation,
    loading,
    error,
    pagination,

    // CRUD
    loadActiveReservations,
    loadReservations,
    //loadStaffList,
    createReservation,
    loadReservationDetails,

    // Workflow statuts
    startReservation,
    closeReservation,
    confirmReservation,
    cancelReservation,
    completeReservation,

    // Paiements
    updatePayment,
    applyDiscount,
    chargeToRoom,
    payerService,
    factureALaChambre,
    downloadFactureService,

    // Assignation
    //assignStaff,

    // Historique
    loadReservationHistory,

    // Setters
    setSelectedReservation,
    setPagination,
  };
};

export default useReservationServices;