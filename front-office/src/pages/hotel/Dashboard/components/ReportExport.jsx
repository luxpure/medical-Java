import React from 'react';
import { toast } from 'react-toastify';
import { Download } from 'lucide-react';
import { useReports } from '../hooks/useReports';

const ReportExport = ({ dateRange, selectedPeriod }) => {
  const { isGeneratingReport, exportReport } = useReports();

  const handleExport = async () => {
    try {
      await exportReport(
        selectedPeriod 
          ? { preset: selectedPeriod }
          : { start: dateRange.startDate, end: dateRange.endDate }
      );
      toast.success(`Rapport exporté (${selectedPeriod || `${dateRange.startDate} → ${dateRange.endDate}`})`);
    } catch (e) {
      toast.error('Erreur lors de l\'export du PDF');
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={isGeneratingReport}
      className="px-3  bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2 disabled:opacity-50"
    >
      <Download className="h-4 w-4" />
      <span>{isGeneratingReport ? 'Génération...' : 'Exporter le Rapport'}</span>
    </button>
  );
};

export default ReportExport;