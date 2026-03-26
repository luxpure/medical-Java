import { FileText } from 'lucide-react';
import { DocumentUpload } from '../upload/DocumentUpload';

export function DocumentsStep({ 
  documents, 
  onAddDocument, 
  onRemoveDocument, 
  errors,
  documentTypeOptions 
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <FileText className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-800">Documents justificatifs</h2>
      </div>

      <DocumentUpload
        documents={documents}
        onAddDocument={onAddDocument}
        onRemoveDocument={onRemoveDocument}
        errors={errors.documents}
        documentTypeOptions={documentTypeOptions}
      />
    </div>
  );
}