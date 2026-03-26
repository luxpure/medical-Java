import React, { useCallback, useState, useEffect, useTransition } from 'react';
import AgencyHeader from './components/AgencyHeader';
import GeneralInfoSection from './components/GeneralInfoSection';
import ContactLocationSection from './components/ContactLocationSection';
import { useAgencyInfo } from './hooks/useAgencyInfo';

const AgencyInfoPage = () => {
  const {
    agencyData,
    isLoading,
    updateAgency,
    isUpdating
  } = useAgencyInfo();

  const [isEditing, setIsEditing] = useState(false);
  const [localData, setLocalData] = useState({});
  const [isPending, startTransition] = useTransition();

  // Synchronisation optimisée des données
  useEffect(() => {
    if (agencyData && Object.keys(agencyData).length > 0) {
      setLocalData(agencyData);
    }
  }, [agencyData]);

  const handleInputChange = useCallback((field, value) => {
    setLocalData(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const handleSave = useCallback((e) => {
    e.preventDefault();
    startTransition(() => {
      updateAgency(localData, {
        onSuccess: () => {
          setIsEditing(false);
        }
      });
    });
  }, [localData, updateAgency]);

  const handleCancel = useCallback(() => {
    setLocalData(agencyData);
    setIsEditing(false);
  }, [agencyData]);

  const startEditing = useCallback(() => {
    setIsEditing(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        
        <AgencyHeader
          agencyData={isEditing ? localData : agencyData}
          isEditing={isEditing}
          isLoading={isUpdating || isPending}
          onStartEdit={startEditing}
          onSave={handleSave}
          onCancel={handleCancel}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GeneralInfoSection
            agencyData={isEditing ? localData : agencyData}
            isEditing={isEditing}
            onInputChange={handleInputChange}
          />
          
          <ContactLocationSection
            agencyData={isEditing ? localData : agencyData}
            isEditing={isEditing}
            onInputChange={handleInputChange}
          />
        </div>
      </div>
    </div>
  );
};

export default AgencyInfoPage;