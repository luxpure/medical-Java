import { useState, useCallback } from 'react';
import { 
  format, 
  subDays, 
  subMonths, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth,
  startOfYear,
  endOfYear 
} from 'date-fns';
import { fr } from 'date-fns/locale';

export const useDateFilter = (initialPeriod = 'mois') => {
  const [selectedPeriod, setSelectedPeriod] = useState(initialPeriod);
  const [dateRange, setDateRange] = useState({
    startDate: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd')
  });

  // Logique centralisée pour calculer les dates selon le preset
  const calculatePresetDates = useCallback((period) => {
    const now = new Date();
    let startDate, endDate;

    switch (period) {
      case 'jour':
        startDate = endDate = format(now, 'yyyy-MM-dd');
        break;
      case 'semaine':
        startDate=format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'); // lundi
        endDate=format(now, 'yyyy-MM-dd');
        break;
      case 'mois':
        startDate = format(startOfMonth(now), 'yyyy-MM-dd');
        endDate = format(endOfMonth(now), 'yyyy-MM-dd');
        break;
      case 'trimestre':
        startDate = format(subMonths(now, 3), 'yyyy-MM-dd');
        endDate = format(now, 'yyyy-MM-dd');
        break;
      case 'semestre':
        startDate = format(subMonths(now, 6), 'yyyy-MM-dd');
        endDate = format(now, 'yyyy-MM-dd');
        break;
      case 'annee':
        startDate = format(startOfYear(now), 'yyyy-MM-dd');
        endDate = format(now, 'yyyy-MM-dd');
        break;
      default:
        // Pour "personnalisée", on garde les dates actuelles
        return null;
    }

    return { startDate, endDate };
  }, []);

  // Changer la période prédéfinie
  const handlePeriodChange = useCallback((period, onPeriodChange) => {
    setSelectedPeriod(period);
    
    const dates = calculatePresetDates(period);
    if (dates) {
      setDateRange(dates);
      
      // Notifier le parent si une callback est fournie
      if (onPeriodChange) {
        onPeriodChange(period, dates);
      }
    }
  }, [calculatePresetDates]);

  // Changer les dates manuellement
  const handleDateRangeChange = useCallback((newDateRange, onPeriodChange) => {
    setDateRange(newDateRange);
    setSelectedPeriod(''); // Reset à "personnalisée"
    
    // Notifier le parent si une callback est fournie
    if (onPeriodChange) {
      onPeriodChange('custom', newDateRange);
    }
  }, []);

  // Options pour les selects
  const periodOptions = [
    { value: '', label: 'Personnalisée' },
    { value: 'jour', label: 'Aujourd\'hui' },
    { value: 'semaine', label: 'Cette semaine' },
    { value: 'mois', label: 'Ce mois' },
    { value: 'trimestre', label: 'Ce trimestre' },
    { value: 'semestre', label: 'Ce semestre' },
    { value: 'annee', label: 'Cette année' }
  ];

  return {
    // États
    selectedPeriod,
    dateRange,
    
    // Actions
    handlePeriodChange,
    handleDateRangeChange,
    setDateRange,
    setSelectedPeriod,
    
    // Utilitaires
    periodOptions,
    calculatePresetDates
  };
};