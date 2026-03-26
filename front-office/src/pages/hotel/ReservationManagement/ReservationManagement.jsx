import React from 'react';
import { Calendar, Plus } from 'lucide-react';
import { useReservationManagement } from './hooks/useReservationManagement';
import ReservationStats from './components/ReservationStats';
import ReservationFilters from './components/ReservationFilters';
import ReservationTable from './components/ReservationTable';
import ReservationModal from './components/ReservationModal';
import PageHeader from '../../../components/Layout/PageHeader';
import Pagination from '../../../components/common/UI/Pagination';

const ReservationManagement = () => {
  const {
    showModal,
    newReservation,
    editingReservation,
    handleAddReservation,
    handleSubmitReservation,
    stats,
    filterStatus,
    setFilterStatus,
    dateDebut,         
    dateFin,           
    setDateDebut,      
    setDateFin,        
    handleClearFilters, 
    searchTerm,
    setSearchTerm,
    reservations,
    loadingReservations,
    getStatusColor,
    handleStatusChange,
    handleEditReservation,
    handleDownloadFacture,
    handlePayment,
    updateClientField,
    updateReservationField,
    paginationData,
    handlePageChange,
    loadingPage,
    setShowModal
  } = useReservationManagement();

  return (
    <div className="space-y-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen p-6">
      <PageHeader
        title="Gestion des réservations"
        subtitle="Gérez toutes les réservations de votre établissement"
        icon={<Calendar className="h-8 w-8 text-blue-600" />}
        action={{
          label: "Nouvelle réservation",
          icon: <Plus className="h-5 w-5" />,
          onClick: handleAddReservation
        }}
      />

      <ReservationStats stats={stats} loading={loadingReservations} />

      <ReservationFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        dateDebut={dateDebut}           
        setDateDebut={setDateDebut}     
        dateFin={dateFin}               
        setDateFin={setDateFin}         
        onClearFilters={handleClearFilters}
      />

      <ReservationTable
        reservations={reservations}
        getStatusColor={getStatusColor}
        onStatusChange={handleStatusChange}
        onPayment={handlePayment}
        loadingReservations={loadingReservations}
        onAddReservation={handleAddReservation}
        onEditReservation={handleEditReservation}
        onDownloadFacture={handleDownloadFacture}
        loadingPage={loadingPage}
      />

      {paginationData.last_page > 1 && (
        <Pagination
          currentPage={paginationData.current_page}
          totalPages={paginationData.last_page}
          onPageChange={handlePageChange}
          totalItems={paginationData.total}
          itemsPerPage={paginationData.per_page}
        />
      )}

      {showModal && (
        <ReservationModal
          newReservation={newReservation}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmitReservation}
          editingReservation={editingReservation}
          updateClientField={updateClientField}
          updateReservationField={updateReservationField}
        />
      )}
    </div>
  );
};

export default ReservationManagement;