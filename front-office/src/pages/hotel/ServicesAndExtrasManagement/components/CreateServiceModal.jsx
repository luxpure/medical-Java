// components/CreateServiceModal.jsx

import { useState } from "react";
import { X, DollarSign, Clock, Users, Tag, AlertCircle, Upload, Trash2 } from "lucide-react";

const CreateServiceModal = ({ isOpen, onClose, onSubmit, categories, loading }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category_id: "",
    price: "",
    duration: "",
    max_quantity: "",
    available_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    start_time: "09:00",
    end_time: "18:00",
    is_active: true,
  });

  // ✅ CORRECTION : Stocker les fichiers séparément
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const handleDayToggle = (day) => {
    setFormData(prev => ({
      ...prev,
      available_days: prev.available_days.includes(day)
        ? prev.available_days.filter(d => d !== day)
        : [...prev.available_days, day]
    }));
  };

  // ✅ CORRECTION : Gestion correcte des fichiers
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length > 0) {
      setImageFiles(files);
      
      // Créer des previews
      const previews = files.map(file => URL.createObjectURL(file));
      setImagePreviews(previews);
      
      console.log('📸 Fichiers sélectionnés:', files.length);
    }
  };

  // ✅ NOUVEAU : Supprimer une image
  const removeImage = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => {
      URL.revokeObjectURL(prev[index]); // Libérer la mémoire
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Le nom est requis";
    }
    if (!formData.category_id) {
      newErrors.category_id = "Veuillez sélectionner une catégorie";
    }
    if (!formData.price || formData.price <= 0) {
      newErrors.price = "Le prix doit être supérieur à 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const data = new FormData();
    
    // Champs simples
    data.append('name', formData.name);
    data.append('description', formData.description || "");
    data.append('category_id', formData.category_id);
    data.append('price', formData.price);
    data.append('duration', formData.duration || "");
    data.append('max_quantity', formData.max_quantity || 1);
    data.append('is_active', formData.is_active ? '1' : '0');

    // JSON Strings
    data.append('available_days', JSON.stringify(formData.available_days));
    data.append('available_hours', JSON.stringify({
      start: formData.start_time,
      end: formData.end_time
    }));

    // ✅ CORRECTION : Ajouter les fichiers correctement
    if (imageFiles.length > 0) {
      imageFiles.forEach((file, index) => {
        data.append('images[]', file);
        console.log(`📎 Image ${index + 1}:`, file.name, file.type, file.size);
      });
    }

    // 🔍 DEBUG : Vérifier le contenu du FormData
    console.log('📤 FormData envoyé:');
    for (let [key, value] of data.entries()) {
      if (value instanceof File) {
        console.log(`${key}:`, `File(${value.name}, ${value.size} bytes)`);
      } else {
        console.log(`${key}:`, value);
      }
    }

    onSubmit(data);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category_id: "",
      price: "",
      duration: "",
      max_quantity: "",
      available_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      start_time: "09:00",
      end_time: "18:00",
      is_active: true,
    });
    setImageFiles([]);
    setImagePreviews([]);
    setErrors({});
  };

  const handleClose = () => {
    // Libérer la mémoire des previews
    imagePreviews.forEach(url => URL.revokeObjectURL(url));
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">Nouveau service</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all"
          >
            <X className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Nom */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du service <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ex: Massage relaxant, Cours de yoga..."
              className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              required
            />
            {errors.name && (
              <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
                <AlertCircle className="h-4 w-4 mt-0.5" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder="Décrivez le service..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Catégorie & Prix */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Tag className="inline h-4 w-4 mr-1" />
                Catégorie <span className="text-red-500">*</span>
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.category_id ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              >
                <option value="">-- Sélectionner --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label || cat.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
                  <AlertCircle className="h-4 w-4 mt-0.5" />
                  {errors.category_id}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <DollarSign className="inline h-4 w-4 mr-1" />
                Prix (MAD) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="0.00"
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.price ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.price && (
                <p className="mt-1.5 text-sm text-red-600 flex items-start gap-1">
                  <AlertCircle className="h-4 w-4 mt-0.5" />
                  {errors.price}
                </p>
              )}
            </div>
          </div>

          {/* Jours disponibles */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Jours d'ouverture
            </label>
            <div className="flex flex-wrap gap-2">
              {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayToggle(day)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    formData.available_days.includes(day) 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {day.slice(0, 3).toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Horaires */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Heure début
              </label>
              <input 
                type="time" 
                name="start_time" 
                value={formData.start_time} 
                onChange={handleChange} 
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Heure fin
              </label>
              <input 
                type="time" 
                name="end_time" 
                value={formData.end_time} 
                onChange={handleChange} 
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* ✅ CORRECTION COMPLÈTE : Section Images */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photos du service
            </label>
            
            {/* Input file caché */}
            <input 
              type="file" 
              multiple 
              accept="image/jpeg,image/png,image/jpg,image/webp"
              onChange={handleFileChange}
              className="hidden"
              id="service-images"
            />
            
            {/* Bouton de sélection */}
            <label
              htmlFor="service-images"
              className="flex items-center justify-center gap-2 w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 cursor-pointer transition-colors"
            >
              <Upload className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-600">
                {imageFiles.length > 0 
                  ? `${imageFiles.length} image(s) sélectionnée(s)` 
                  : 'Choisir des images'}
              </span>
            </label>

            {/* Prévisualisation des images */}
            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-3 mt-4">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 p-1.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                    <div className="absolute bottom-1 left-1 px-2 py-0.5 bg-black/60 text-white text-xs rounded">
                      {imageFiles[index]?.name.slice(0, 15)}...
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Durée & Capacité */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="inline h-4 w-4 mr-1" />
                Durée (minutes)
              </label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                min="0"
                placeholder="Ex: 60"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Users className="inline h-4 w-4 mr-1" />
                Capacité max
              </label>
              <input
                type="number"
                name="max_quantity"
                value={formData.max_quantity}
                onChange={handleChange}
                min="1"
                placeholder="Ex: 10"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Service actif */}
          <div className="flex items-center">
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label className="ml-2 text-sm text-gray-700">
              Service actif (visible et réservable)
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              {loading ? "Création..." : "Créer le service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateServiceModal;