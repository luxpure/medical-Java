import { useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import { FormInput } from '../forms/FormInput';
import { FormSelect } from '../forms/FormSelect';

export function DocumentUpload({ 
  documents, 
  onAddDocument, 
  onRemoveDocument, 
  errors,
  documentTypeOptions 
}) {
  const [currentDoc, setCurrentDoc] = useState({
    type_document: '',
    nom_document: '',
    date_emission: '',
    date_expiration: '',
    file: null
  });

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Le fichier doit faire moins de 5MB');
        return;
      }
      setCurrentDoc(prev => ({ ...prev, file, nom_document: file.name }));
    }
  };

  const handleAdd = () => {
    if (!currentDoc.type_document || !currentDoc.file) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    onAddDocument(currentDoc);
    setCurrentDoc({
      type_document: '',
      nom_document: '',
      date_emission: '',
      date_expiration: '',
      file: null
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Documents requis :</strong> Licence d'exploitation, Assurance professionnelle, KBIS/Registre de commerce
        </p>
      </div>

      <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-6 space-y-4">
        <h3 className="font-semibold text-gray-800 mb-4">Ajouter un document</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <FormSelect
            label="Type de document"
            name="type_document"
            value={currentDoc.type_document}
            onChange={(e) => setCurrentDoc(prev => ({ ...prev, type_document: e.target.value }))}
            options={documentTypeOptions}
            required
          />
          <FormInput
            label="Nom du document"
            name="nom_document"
            value={currentDoc.nom_document}
            onChange={(e) => setCurrentDoc(prev => ({ ...prev, nom_document: e.target.value }))}
            placeholder="Ex: Licence 2024"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <FormInput
            label="Date d'émission"
            name="date_emission"
            type="date"
            value={currentDoc.date_emission}
            onChange={(e) => setCurrentDoc(prev => ({ ...prev, date_emission: e.target.value }))}
          />
          <FormInput
            label="Date d'expiration"
            name="date_expiration"
            type="date"
            value={currentDoc.date_expiration}
            onChange={(e) => setCurrentDoc(prev => ({ ...prev, date_expiration: e.target.value }))}
          />
        </div>

        <div className="flex items-center gap-4">
          <label className="cursor-pointer px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2">
            <Upload className="w-4 h-4" />
            <span className="text-sm font-medium">
              {currentDoc.file ? currentDoc.file.name : 'Choisir un fichier'}
            </span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={handleAdd}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Ajouter
          </button>
        </div>
      </div>

      {documents.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800">Documents ajoutés ({documents.length})</h3>
          {documents.map((doc, index) => (
            <div key={index} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-medium text-gray-800">{doc.nom_document}</p>
                  <p className="text-sm text-gray-600">
                    Type: {documentTypeOptions.find(t => t.value === doc.type_document)?.label}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemoveDocument(index)}
                className="text-red-600 hover:text-red-700 text-sm font-medium"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
      )}
      {errors && <p className="text-sm text-red-500">{errors}</p>}
    </div>
  );
}