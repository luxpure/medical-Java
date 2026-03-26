import { useState, useCallback } from 'react';
import { reportsApi } from '../../../../api/hotel/reports.api';
import { subDays, startOfWeek, startOfMonth, startOfYear, format } from 'date-fns';

export const useReports = () => {
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const calculatePresetDates = useCallback((preset) => {
    const today = new Date();

    switch (preset) {
      case 'jour':
        return {
          start: format(today, 'yyyy-MM-dd'),
          end: format(today, 'yyyy-MM-dd')
        };
      case 'semaine':
        return {
          start: format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
          end: format(today, 'yyyy-MM-dd')
        };
      case 'mois':
        return {
          start: format(startOfMonth(today), 'yyyy-MM-dd'),
          end: format(today, 'yyyy-MM-dd')
        };
      case 'trimestre':
        const month = today.getMonth();
        const quarterStartMonth = Math.floor(month / 3) * 3;
        const startQuarter = new Date(today.getFullYear(), quarterStartMonth, 1);
        return {
          start: format(startQuarter, 'yyyy-MM-dd'),
          end: format(today, 'yyyy-MM-dd')
        };
      case 'semestre':
        const semesterMonth = today.getMonth();
        const semesterStartMonth = semesterMonth < 6 ? 0 : 6;
        const startSemester = new Date(today.getFullYear(), semesterStartMonth, 1);
        return {
          start: format(startSemester, 'yyyy-MM-dd'),
          end: format(today, 'yyyy-MM-dd')
        };
      case 'annee':
        return {
          start: format(startOfYear(today), 'yyyy-MM-dd'),
          end: format(today, 'yyyy-MM-dd')
        };
      default:
        return null;
    }
  }, []);

  const exportReport = useCallback(async (params) => {
    setIsGeneratingReport(true);
    try {
      await reportsApi.exportReportPdf(params);
      return true;
    } catch (error) {
      throw error;
    } finally {
      setIsGeneratingReport(false);
    }
  }, []);

  return {
    isGeneratingReport,
    calculatePresetDates,
    exportReport
  };
};