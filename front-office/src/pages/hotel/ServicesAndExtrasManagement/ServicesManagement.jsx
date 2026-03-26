// pages/hotel/ServicesAndExtrasManagement/ServicesManagement.jsx
// ============================================================
// MODULE : GESTION DES SERVICES
// Responsabilité : CRUD services, filtres, pagination, slots, modals services
// Hook utilisé   : useServices
// ============================================================

import { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";

import Pagination from "../../../components/common/UI/Pagination";

// Hook exclusif à ce module
import useServices from "./hooks/useServices";
// Hook partagé (réservations actives pour CreateReservationModal)
import useReservationServices from "./hooks/useReservationServices";

// Composants UI
import ServiceFilters from "./components/ServiceFilters";
import ServicesList from "./components/ServicesList";
import ServiceModal from "./components/ServiceModal";
import CreateServiceModal from "./components/CreateServiceModal";
import EditServiceModal from "./components/EditServiceModal";
import AvailableSlotsModal from "./components/AvailableSlotsModal";
import CreateReservationModal from "./components/CreateReservationModal";

// ─────────────────────────────────────────────────────────────
// Props
//   triggerCreateModal  : boolean – levé par le parent (index.jsx)
//                         pour ouvrir le modal "Créer service"
//   onCreateModalHandled: callback – signale au parent que le modal
//                         a été pris en charge (reset du trigger)
// ─────────────────────────────────────────────────────────────
const ServicesManagement = ({ triggerCreateModal = false, onCreateModalHandled }) => {

  // ── STATE LOCAL ────────────────────────────────────────────
  const [filters, setFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Modals spécifiques aux services
  const [modals, setModals] = useState({
    createService:     false,
    editService:       false,
    serviceDetails:    false,
    availableSlots:    false,
    createReservation: false,
  });

  // Données temporaires portées par les modals
  const [tempData, setTempData] = useState({
    selectedService: null,
    selectedSlot:    null,
  });

  // ── HOOKS ──────────────────────────────────────────────────
  const {
    services,
    categories,
    availableSlots,
    loading,
    pagination,
    loadServices,
    createService,
    updateService,
    deleteService,
    toggleStatus,
    togglePopular,
    loadCategories,
    loadAvailableSlots,
  } = useServices();

  // Réservations actives : utilisées uniquement dans CreateReservationModal
  const {
    activeReservations,
    loadActiveReservations,
    createReservation,
    loading: reservationsLoading,
  } = useReservationServices();

  // ── EFFECTS ────────────────────────────────────────────────

  // Chargement initial
  useEffect(() => {
    loadCategories();
    loadServices();
    loadActiveReservations();
  }, []);

  // Recharger quand les filtres changent
  useEffect(() => {
    loadServices(filters);
  }, [filters]);

  // Réagir au trigger venant du parent (bouton "Ajouter" dans le header)
  useEffect(() => {
    if (triggerCreateModal) {
      openModal("createService");
      onCreateModalHandled?.();
    }
  }, [triggerCreateModal]);

  // ── HELPERS MODALS ─────────────────────────────────────────

  const openModal = useCallback((name, data = {}) => {
    setModals((prev) => ({ ...prev, [name]: true }));
    if (data.service) {
      setTempData((prev) => ({ ...prev, selectedService: data.service }));
    }
  }, []);

  const closeModal = useCallback((name) => {
    setModals((prev) => ({ ...prev, [name]: false }));
    setTimeout(() => {
      if (name === "serviceDetails") {
        setTempData((prev) => ({ ...prev, selectedService: null }));
      }
      if (name === "availableSlots") {
        setTempData((prev) => ({ ...prev, selectedSlot: null }));
      }
    }, 300);
  }, []);

  const closeAllModals = useCallback(() => {
    setModals({
      createService:     false,
      editService:       false,
      serviceDetails:    false,
      availableSlots:    false,
      createReservation: false,
    });
    setTempData({ selectedService: null, selectedSlot: null });
  }, []);

  // ── HANDLERS : CRUD SERVICES ───────────────────────────────

  const handleCreateService = useCallback(async (formData) => {
    try {
      await createService(formData);
      closeModal("createService");
      toast.success("Service créé avec succès !");
    } catch (err) {
      console.error("Erreur création service:", err);
    }
  }, [createService, closeModal]);

  const handleEditService = useCallback((service) => {
    setTempData((prev) => ({ ...prev, selectedService: service }));
    openModal("editService");
  }, [openModal]);

  const handleUpdateService = useCallback(async (serviceId, formData) => {
    try {
      await updateService(serviceId, formData);
      closeModal("editService");
      toast.success("Service mis à jour !");
    } catch (err) {
      console.error("Erreur mise à jour:", err);
    }
  }, [updateService, closeModal]);

  const handleDeleteService = useCallback(async (serviceId) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce service ?")) return;
    try {
      await deleteService(serviceId);
      toast.success("Service supprimé !");
    } catch (err) {
      console.error("Erreur suppression:", err);
    }
  }, [deleteService]);

  const handleToggleStatus = useCallback(async (serviceId) => {
    try {
      await toggleStatus(serviceId);
    } catch (err) {
      console.error("Erreur toggle status:", err);
    }
  }, [toggleStatus]);

  const handleTogglePopular = useCallback(async (serviceId) => {
    try {
      await togglePopular(serviceId);
    } catch (err) {
      console.error("Erreur toggle popular:", err);
    }
  }, [togglePopular]);

  const handleViewServiceDetails = useCallback((service) => {
    openModal("serviceDetails", { service });
  }, [openModal]);

  // ── HANDLERS : PAGINATION ──────────────────────────────────

  const handlePageChange = useCallback((newPage) => {
    setCurrentPage(newPage);
    loadServices({ ...filters, page: newPage, per_page: pagination.per_page });
  }, [filters, pagination.per_page, loadServices]);

  // ── HANDLERS : CRÉNEAUX & RÉSERVATION ─────────────────────

  const handleBookService = useCallback(async (service) => {
    setTempData((prev) => ({ ...prev, selectedService: service }));
    openModal("availableSlots");
    try {
      await loadAvailableSlots(service.services_id, selectedDate);
    } catch (err) {
      console.error("Erreur chargement créneaux:", err);
    }
  }, [openModal, selectedDate, loadAvailableSlots]);

  const handleDateChange = useCallback(async (newDate) => {
    setSelectedDate(newDate);
    if (tempData.selectedService) {
      try {
        await loadAvailableSlots(tempData.selectedService.services_id, newDate);
      } catch (err) {
        console.error("Erreur chargement créneaux:", err);
      }
    }
  }, [tempData.selectedService, loadAvailableSlots]);

  const handleSelectSlot = useCallback((slot) => {
    setTempData((prev) => ({
      ...prev,
      selectedSlot: { ...slot, date: selectedDate },
    }));
    setModals((prev) => ({
      ...prev,
      availableSlots:    false,
      createReservation: true,
    }));
  }, [selectedDate]);

  const handleCreateReservation = useCallback(async (formData) => {
    try {
      if (!tempData.selectedService || !tempData.selectedSlot) {
        toast.error("Erreur : Service ou créneau non sélectionné");
        return;
      }

      const formatTime = (timeString) =>
        timeString ? timeString.substring(0, 5) : null;

      const reservationPayload = {
        ...formData,
        reservation_id: formData.reservation_id,
        service_id:     tempData.selectedService.services_id,
        service_date:   tempData.selectedSlot.date,
        service_time:   formatTime(tempData.selectedSlot.time_slot),
        quantity:       1,
      };

      await createReservation(reservationPayload);
      closeAllModals();
      toast.success("Réservation créée avec succès !");
    } catch (err) {
      console.error("Erreur création réservation:", err);
      if (err.response?.data?.errors) {
        const messages = Object.values(err.response.data.errors).flat().join("\n");
        toast.error(messages);
      } else {
        toast.error("Erreur lors de la création.");
      }
    }
  }, [createReservation, closeAllModals, tempData]);

  // ── HANDLERS : FILTRES ─────────────────────────────────────

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // ── RENDER ─────────────────────────────────────────────────

  const isLoading = loading || reservationsLoading;

  return (
    <>
      {/* Filtres */}
      <ServiceFilters
        categories={categories}
        onFilterChange={handleFilterChange}
        loading={isLoading}
      />

      {/* Liste des services */}
      <ServicesList
        services={services}
        loading={isLoading}
        onViewDetails={handleViewServiceDetails}
        onBookNow={handleBookService}
        onEdit={handleEditService}
        onDelete={handleDeleteService}
        onToggleStatus={handleToggleStatus}
        onTogglePopular={handleTogglePopular}
      />

      {/* Pagination */}
      {services.length > 0 && !isLoading && (
        <div className="flex items-center justify-between bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-sm text-gray-600">
            Affichage de <strong>{services.length}</strong>{" "}
            service{services.length > 1 ? "s" : ""}
          </p>
          {pagination.last_page > 1 && (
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

      {/* ── MODALS ────────────────────────────────────────── */}

      {modals.createService && (
        <CreateServiceModal
          isOpen={modals.createService}
          onClose={() => closeModal("createService")}
          onSubmit={handleCreateService}
          categories={categories}
          loading={isLoading}
        />
      )}

      {modals.editService && (
        <EditServiceModal
          isOpen={modals.editService}
          service={tempData.selectedService}
          onClose={() => closeModal("editService")}
          onSubmit={handleUpdateService}
          categories={categories}
          loading={isLoading}
        />
      )}

      <ServiceModal
        isOpen={modals.serviceDetails}
        service={tempData.selectedService}
        onClose={() => closeModal("serviceDetails")}
        onBookNow={handleBookService}
      />

      <AvailableSlotsModal
        isOpen={modals.availableSlots}
        service={tempData.selectedService}
        selectedDate={selectedDate}
        onDateChange={handleDateChange}
        slots={availableSlots}
        loading={isLoading}
        onSelectSlot={handleSelectSlot}
        onClose={() => closeModal("availableSlots")}
      />

      <CreateReservationModal
        isOpen={modals.createReservation}
        service={tempData.selectedService}
        selectedSlot={tempData.selectedSlot}
        onSubmit={handleCreateReservation}
        loading={isLoading}
        onClose={() => closeModal("createReservation")}
        activeReservations={activeReservations}
      />
    </>
  );
};

export default ServicesManagement;