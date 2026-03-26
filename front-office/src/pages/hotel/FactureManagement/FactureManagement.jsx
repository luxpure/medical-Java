import React, { useState } from "react";
import { ReceiptText } from "lucide-react";
import { useFactureManagement } from "./hooks/useFactureManagement";
import StatisticsPanel from "./components/StatisticsPanel";
import SearchAndFilter from "./components/SearchAndFilter";
import FactureTable from "./components/FactureTable";
import PaymentModal from "./components/PaymentModal";
import PageHeader from '../../../components/Layout/PageHeader';
import Pagination from '../../../components/common/UI/Pagination'; // 1. Ajout de l'import

const FactureManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const {
    factures,
    pagination,
    summaryData,
    selectedFacture,
    isLoading,
    isLoadingSummary,
    isError,
    isDownloading,
    isSavingPaiement,
    paymentModal,
    handleDownload,
    handlePay,
    handleConfirmPayment
  } = useFactureManagement(page, searchTerm, statusFilter);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <PageHeader
        title="Gestion des Factures"
        subtitle="Gérez les factures de votre établissement"
        icon={<ReceiptText className="h-8 w-8 text-blue-600" />}
      />

      <StatisticsPanel summaryData={summaryData} loading={isLoadingSummary} />

      <SearchAndFilter
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <FactureTable
        factures={factures}
        isLoading={isLoading}
        isError={isError}
        onDownload={handleDownload}
        onPay={handlePay}
        isDownloading={isDownloading}
      />

      {/* 2. Ajout de la pagination globale */}
      {pagination && pagination.last_page > 1 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.last_page}
          onPageChange={setPage}
          totalItems={pagination.total}
          itemsPerPage={pagination.per_page || 10}
        />
      )}

      {paymentModal.isOpen && (
        <PaymentModal
          facture={selectedFacture}
          onClose={paymentModal.close}
          onConfirm={handleConfirmPayment}
          isLoading={isSavingPaiement}
        />
      )}
    </div>
  );
};

export default FactureManagement;