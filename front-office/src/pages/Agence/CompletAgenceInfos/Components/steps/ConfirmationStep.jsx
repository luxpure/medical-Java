import { CheckCircle } from 'lucide-react';

export function ConfirmationStep({ 
  formData, 
  documents, 
  errors,
  typeAgenceOptions 
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <CheckCircle className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-800">Vérification des informations</h2>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-800 mb-3">Informations générales</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-600">Nom commercial:</span> <strong>{formData.nom_commercial}</strong></div>
            <div><span className="text-gray-600">Type:</span> <strong>{typeAgenceOptions.find(t => t.value === formData.type_agence)?.label}</strong></div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-800 mb-3">Localisation</h3>
          <p className="text-sm"><strong>{formData.ville}, {formData.pays}</strong></p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-800 mb-3">Contact</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-600">Téléphone:</span> <strong>{formData.telephone}</strong></div>
            {formData.email_commercial && <div><span className="text-gray-600">Email:</span> <strong>{formData.email_commercial}</strong></div>}
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-800 mb-3">Documents ({documents.length})</h3>
          <ul className="text-sm space-y-1">
            {documents.map((doc, i) => (
              <li key={i}>• {doc.nom_document}</li>
            ))}
          </ul>
        </div>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 text-sm">{errors.submit}</p>
        </div>
      )}
    </div>
  );
}