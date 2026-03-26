// pages/hotel/ServicesAndExtrasManagement/ReservationsManagement.jsx
// ============================================================
// MODULE : GESTION DES RÉSERVATIONS DE SERVICES
// Responsabilité : liste réservations, workflow statuts, paiement,
//                  assignation personnel, filtres, pagination
// Hook utilisé   : useReservationServices
// ============================================================

import { useState, useEffect, useCallback } from "react";
import { Filter, Bell } from "lucide-react";
import { toast } from "react-toastify";
import ServiceNotificationToast from "../../../components/common/UI/ServiceNotificationToast";
import useServiceNotifications from "./hooks/useServiceNotifications";

import Pagination from "../../../components/common/UI/Pagination";
import ConfirmationModal from "../../../components/common/UI/ConfirmationModal";

// Hook exclusif à ce module
import useReservationServices from "./hooks/useReservationServices";

// Composants UI
import ReservationsList from "./components/ReservationsList";
//import AssignStaffModal from "./components/AssignStaffModal";
import PaymentModal from "./components/PaymentModal";

const ReservationsManagement = () => {

  // ── STATE LOCAL ────────────────────────────────────────────
  const [notifications, setNotifications] = useState([]);
  const [showNotificationBell, setShowNotificationBell] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "warning",
    onConfirm: () => {},
    showInput: false,
    inputValue: ""
  });
  const [modals, setModals] = useState({
    //assignStaff: false,
    payment:     false,
  });

  const [tempData, setTempData] = useState({
    selectedReservation: null,
  });

  // Filtres actifs — conservés pour les combinaisons filtre + pagination
  const [activeFilters, setActiveFilters] = useState({
    status:         "",
    payment_status: "",
  });

  const [currentPage, setCurrentPage] = useState(1);

  // ── HOOK ───────────────────────────────────────────────────

  const {
    reservations,
    staffList,
    pagination,             // { current_page, last_page, total, per_page }
    loading,
    loadReservations,
    //loadStaffList,
    confirmReservation,
    startReservation,
    closeReservation,
    cancelReservation,
    completeReservation,
    //assignStaff,
    payerService,
    factureALaChambre,
  } = useReservationServices();
  

  // ── EFFECTS ────────────────────────────────────────────────

  useEffect(() => {
    // ✅ Chargement initial sans filtres vides
    loadReservations({ page: 1, per_page: pagination?.per_page ?? 15 });
    //loadStaffList();
  }, []);

  // ── HELPERS MODALS ─────────────────────────────────────────

  const openModal = useCallback((name, reservation = null) => {
    setModals((prev) => ({ ...prev, [name]: true }));
    if (reservation) {
      setTempData((prev) => ({ ...prev, selectedReservation: reservation }));
    }
  }, []);

  const closeModal = useCallback((name) => {
    setModals((prev) => ({ ...prev, [name]: false }));
    setTimeout(() => {
      setTempData({ selectedReservation: null });
    }, 300);
  }, []);

  // ── NOTIFICATIONS TEMPS RÉEL ────────────────────────────────
const handleNotification = useCallback((notification) => {
  const newNotif = { ...notification, id: Date.now() };
  setNotifications(prev => [newNotif, ...prev]);
  setShowNotificationBell(true);

  // Affichage de la modal via Toastify (mais configuré comme un conteneur vide)
  toast.info(
    <ServiceNotificationToast 
      notification={newNotif}
      onClose={() => {
        setNotifications(prev => prev.filter(n => n.id !== newNotif.id));
        toast.dismiss(`notif-${newNotif.id}`); // Ferme proprement le toast
      }}
    />,
    {
      toastId: `notif-${newNotif.id}`,
      position: "top-center", // Peu importe car notre CSS fixe le centre
      autoClose: 3600000,     // 1 heure
      hideProgressBar: true,
      closeButton: false,
      // On rend le container invisible pour ne laisser place qu'à notre modal
      className: "!bg-transparent !shadow-none !p-0 !w-screen !h-screen !max-w-none !flex !items-center !justify-center",
      bodyClassName: "!p-0 !m-0 !w-full",
    }
  );

  // Refresh data
  const cleanFilters = Object.fromEntries(
    Object.entries(activeFilters).filter(([, v]) => v !== "" && v !== null)
  );
  loadReservations({ ...cleanFilters, page: currentPage, per_page: pagination?.per_page ?? 15 });
}, [activeFilters, currentPage, pagination, loadReservations]);
const { isConnected } = useServiceNotifications(handleNotification);
  // ── HANDLERS : PAGINATION & FILTRES ───────────────────────

  /**
   * Applique un filtre et remet la page à 1.
   * ✅ Nettoie les filtres vides avant envoi pour éviter status="" côté Laravel
   */
  const handleFilterChange = useCallback((key, value) => {
    const newFilters = { ...activeFilters, [key]: value };
    setActiveFilters(newFilters);
    setCurrentPage(1);
    
    // ✅ Retirer les clés vides avant envoi API
    const cleanFilters = Object.fromEntries(
      Object.entries(newFilters).filter(([, v]) => v !== "" && v !== null)
    );
    
    loadReservations({ ...cleanFilters, page: 1, per_page: pagination?.per_page ?? 15 });
  }, [activeFilters, pagination, loadReservations]);

  /**
   * Change de page en conservant les filtres actifs.
   * ✅ Nettoie les filtres vides avant envoi
   */
  const handlePageChange = useCallback((newPage) => {
    setCurrentPage(newPage);
    
    // ✅ Retirer les clés vides
    const cleanFilters = Object.fromEntries(
      Object.entries(activeFilters).filter(([, v]) => v !== "" && v !== null)
    );
    
    loadReservations({ ...cleanFilters, page: newPage, per_page: pagination?.per_page ?? 15 });
  }, [activeFilters, pagination, loadReservations]);

  // ── HANDLERS : WORKFLOW STATUTS ────────────────────────────


  const handleConfirmReservation = useCallback(async (reservationId) => {
    setConfirmModal({
      isOpen: true,
      title: "Confirmer la réservation",
      message: "Voulez-vous confirmer cette réservation de service ?",
      type: "success",
      confirmText: "Confirmer",
      onConfirm: async () => {
        try {
          await confirmReservation(reservationId);
          toast.success("Réservation confirmée !");
          setConfirmModal({ ...confirmModal, isOpen: false });
        } catch (err) {
          console.error("Erreur confirmation:", err);
        }
      }
    });
  }, [confirmReservation]);

  const handleStartReservation = useCallback(async (reservationId) => {
    setConfirmModal({
      isOpen: true,
      title: "Démarrer le service",
      message: "Le service va passer en statut 'En cours'. Continuer ?",
      type: "start",
      confirmText: "Démarrer",
      onConfirm: async () => {
        try {
          await startReservation(reservationId);
          toast.success("Service démarré !");
          setConfirmModal({ ...confirmModal, isOpen: false });
        } catch (err) {
          console.error("Erreur démarrage:", err);
        }
      }
    });
  }, [startReservation]);

  const handleCloseReservation = useCallback(async (reservationId) => {
    setConfirmModal({
      isOpen: true,
      title: "Clôturer le service",
      message: "Cette action est définitive. Le service sera marqué comme clôturé.",
      type: "close",
      confirmText: "Clôturer",
      onConfirm: async () => {
        try {
          await closeReservation(reservationId);
          toast.success("Service clôturé !");
          setConfirmModal({ ...confirmModal, isOpen: false });
        } catch (err) {
          console.error("Erreur clôture:", err);
        }
      }
    });
  }, [closeReservation]);

  const handleCancelReservation = useCallback(async (reservationId) => {
    setConfirmModal({
      isOpen: true,
      title: "Annuler la réservation",
      message: "Veuillez indiquer la raison de l'annulation (optionnel)",
      type: "danger",
      confirmText: "Annuler la réservation",
      showInput: true,
      inputPlaceholder: "Raison de l'annulation...",
      inputValue: "",
      onConfirm: async () => {
        try {
          await cancelReservation(reservationId, { reason: confirmModal.inputValue || null });
          toast.success("Réservation annulée !");
          setConfirmModal({ ...confirmModal, isOpen: false });
        } catch (err) {
          console.error("Erreur annulation:", err);
        }
      }
    });
  }, [cancelReservation]);

  const handleCompleteReservation = useCallback(async (reservationId) => {
    setConfirmModal({
      isOpen: true,
      title: "Marquer comme terminé",
      message: "Le service sera marqué comme terminé. Vous pourrez ensuite enregistrer le paiement.",
      type: "success",
      confirmText: "Marquer terminé",
      onConfirm: async () => {
        try {
          await completeReservation(reservationId);
          toast.success("Service marqué comme terminé !");
          setConfirmModal({ ...confirmModal, isOpen: false });
        } catch (err) {
          console.error("Erreur complétion:", err);
        }
      }
    });
  }, [completeReservation]);

  // ── HANDLERS : ASSIGNATION PERSONNEL ──────────────────────

  /*const handleOpenAssignStaff = useCallback((reservation) => {
    openModal("assignStaff", reservation);
  }, [openModal]);*/

  /*const handleAssignStaff = useCallback(async (reservationId, staffId) => {
    try {
      await assignStaff(reservationId, staffId);
      closeModal("assignStaff");
      toast.success("Personnel assigné avec succès !");
    } catch (err) {
      console.error("Erreur assignation:", err);
    }
  }, [assignStaff, closeModal]);*/

  // ── HANDLERS : PAIEMENT ────────────────────────────────────

  const handleOpenPayment = useCallback((reservation) => {
    openModal("payment", reservation);
  }, [openModal]);

  const handlePayer = useCallback(async (reservationId, paymentData) => {
    try {
      await payerService(reservationId, paymentData);
      closeModal("payment");
      toast.success("Paiement enregistré !");
    } catch (err) {
      console.error("Erreur paiement:", err);
    }
  }, [payerService, closeModal]);

  const handleFactureALaChambre = useCallback(async (reservationId) => {
    try {
      await factureALaChambre(reservationId);
      closeModal("payment");
      toast.success("Facturé à la chambre !");
    } catch (err) {
      console.error("Erreur facturation chambre:", err);
    }
  }, [factureALaChambre, closeModal]);

 

  // ── HANDLERS : DÉTAILS ─────────────────────────────────────

  const handleViewReservationDetails = useCallback((reservation) => {
    // TODO: ouvrir un modal de détails réservation
    console.log("Voir détails réservation:", reservation);
  }, []);

  // ── RENDER ─────────────────────────────────────────────────

  return (
    <>
      {/* ── Filtres statuts & paiement ──────────────────────── */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex items-center gap-4">
        <Filter className="h-5 w-5 text-gray-400 shrink-0" />

        <select
          value={activeFilters.status}
          onChange={(e) => handleFilterChange("status", e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="confirmed">Confirmées</option>
          <option value="in_progress">En cours</option>
          <option value="completed">Terminées</option>
          <option value="cancelled">Annulées</option>
        </select>

        <select
          value={activeFilters.payment_status}
          onChange={(e) => handleFilterChange("payment_status", e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Tous les paiements</option>
          <option value="unpaid">Non payé</option>
          <option value="partial">Partiel</option>
          <option value="paid">Payé</option>
        </select>
      </div>
{/* ── Badge connexion temps réel ──────────────────────── */}
{isConnected && (
  <div className="flex items-center gap-2 px-3 py-1 bg-green-50 border border-green-200 rounded-lg">
    <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
    <span className="text-xs font-medium text-green-700">Notifications en temps réel activées</span>
  </div>
)}
      {/* ── Liste des réservations ───────────────────────────── */}
      <ReservationsList
        reservations={reservations}
        loading={loading}
        onViewDetails={handleViewReservationDetails}
        //onAssignStaff={handleOpenAssignStaff}
        onConfirm={handleConfirmReservation}
        onStart={handleStartReservation}
        onPayment={handleOpenPayment}
        onFactureALaChambre={factureALaChambre}
        onCancel={handleCancelReservation}
        onComplete={handleCompleteReservation}
        onClose={handleCloseReservation}
      />

      {/* ── Pagination ──────────────────────────────────────── */}
      {reservations.length > 0 && !loading && (
        <div className="flex items-center justify-between bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600">
            Affichage de{" "}
            <strong>{reservations.length}</strong>{" "}
            réservation{reservations.length > 1 ? "s" : ""}
            {pagination?.total ? (
              <> sur <strong>{pagination.total}</strong></>
            ) : null}
          </p>

          {pagination?.last_page > 1 && (
            <Pagination
              currentPage={pagination.current_page}
              totalPages={pagination.last_page}
              totalItems={pagination.total}
              itemsPerPage={pagination.per_page}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      )}

      {/* ── MODALS ────────────────────────────────────────────── */}

     {/* {modals.assignStaff && (
        <AssignStaffModal
          isOpen={modals.assignStaff}
          onClose={() => closeModal("assignStaff")}
          onSubmit={handleAssignStaff}
          reservation={tempData.selectedReservation}
          staffList={staffList}
          loading={loading}
        />
      )}*/}

      {modals.payment && (
        <PaymentModal
          isOpen={modals.payment}
          onClose={() => closeModal("payment")}
          onPayer={handlePayer}
          onFactureALaChambre={handleFactureALaChambre}
          reservation={tempData.selectedReservation}
          loading={loading}
        />
      )}
      {/*Modal de confirmation */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        confirmText={confirmModal.confirmText}
        showInput={confirmModal.showInput}
        inputPlaceholder={confirmModal.inputPlaceholder}
        inputValue={confirmModal.inputValue}
        onInputChange={(value) => setConfirmModal({ ...confirmModal, inputValue: value })}
      />
    </>
  );
};

export default ReservationsManagement;