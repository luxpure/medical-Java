import React, { memo, useCallback } from "react";
import { Building2 } from "lucide-react";
import { agencyTypes } from "../hooks/useAgencyInfo";

// ---- Input Field component moved outside ----
const InputField = ({ label, field, type = "text", rows, value, isEditing, onChange }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>

      {isEditing ? (
        type === "textarea" ? (
          <textarea
            value={value || ""}
            onChange={(e) => onChange(field, e.target.value)}
            rows={rows}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
          />
        ) : type === "select" ? (
          <select
            value={value || ""}
            onChange={(e) => onChange(field, e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
          >
            {agencyTypes.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            value={value || ""}
            onChange={(e) => onChange(field, e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
          />
        )
      ) : (
        <p className="px-4 py-3 bg-gray-50 rounded-xl font-medium">
          {type === "select"
            ? agencyTypes.find((t) => t.value === value)?.label
            : value || "Non renseigné"}
        </p>
      )}
    </div>
  );
};

const GeneralInfoSection = memo(({ agencyData, isEditing, onInputChange }) => {
  const handleInputChange = useCallback((field, value) => {
    onInputChange(field, value);
  }, [onInputChange]);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
        <Building2 className="text-blue-600" />
        Informations Générales
      </h2>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Nom Commercial" field="nom_commercial" value={agencyData.nom_commercial} isEditing={isEditing} onChange={handleInputChange} />
          <InputField label="Raison Sociale" field="raison_sociale" value={agencyData.raison_sociale} isEditing={isEditing} onChange={handleInputChange} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="SIRET/License" field="siret_ou_license" value={agencyData.siret_ou_license} isEditing={isEditing} onChange={handleInputChange} />
          <InputField label="Type d'Agence" field="type_agence" type="select" value={agencyData.type_agence} isEditing={isEditing} onChange={handleInputChange} />
        </div>

        <InputField label="Description" field="description" type="textarea" rows={4} value={agencyData.description} isEditing={isEditing} onChange={handleInputChange} />
      </div>
    </div>
  );
});

GeneralInfoSection.displayName = "GeneralInfoSection";
export default GeneralInfoSection;
