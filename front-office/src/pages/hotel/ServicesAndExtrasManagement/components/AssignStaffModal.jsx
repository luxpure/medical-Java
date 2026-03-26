// components/AssignStaffModal.jsx

import { X, User, Search, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";

const AssignStaffModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  reservation,
  staffList = [], // Liste du personnel disponible
  loading 
}) => {
  //const [selectedStaff, setSelectedStaff] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (isOpen) {
      setSelectedStaff(reservation?.staff_assigned || '');
      setSearchTerm('');
      setError('');
    }
  }, [isOpen, reservation]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!selectedStaff) {
      setError('Veuillez sélectionner un membre du personnel');
      return;
    }

    onSubmit(reservation?.id, selectedStaff);
  };

  // Filtrer le personnel selon la recherche
  const filteredStaff = staffList.filter(staff => 
    staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staff.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Assigner du personnel
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Réservation #{reservation?.id}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Recherche */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher un employé..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Liste du personnel */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Sélectionner un employé <span className="text-red-500">*</span>
            </label>
            
            {filteredStaff.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <User className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">Aucun employé disponible</p>
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-2">
                {filteredStaff.map((staff) => (
                  <label
                    key={staff.id}
                    className={`
                      flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all
                      ${selectedStaff === staff.id.toString()
                        ? 'bg-blue-50 border-2 border-blue-600'
                        : 'bg-white border-2 border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <input
                      type="radio"
                      name="staff"
                      value={staff.id}
                      checked={selectedStaff === staff.id.toString()}
                      onChange={(e) => {
                        setSelectedStaff(e.target.value);
                        setError('');
                      }}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{staff.name}</p>
                      {staff.role && (
                        <p className="text-sm text-gray-500">{staff.role}</p>
                      )}
                    </div>
                    {staff.is_available !== undefined && !staff.is_available && (
                      <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                        Occupé
                      </span>
                    )}
                  </label>
                ))}
              </div>
            )}

            {error && (
              <p className="mt-2 text-sm text-red-600 flex items-start gap-1">
                <AlertCircle className="h-4 w-4 mt-0.5" />
                {error}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !selectedStaff}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {loading ? 'Assignation...' : 'Assigner'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignStaffModal;