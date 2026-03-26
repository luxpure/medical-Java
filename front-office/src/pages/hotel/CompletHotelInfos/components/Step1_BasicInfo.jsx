import InputField from "../../../../components/common/UI/InputField";

const Step1_BasicInfo = ({ hotelData, setHotelData, renderStars }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <h3 className="text-xl font-semibold text-gray-800 mb-2">Informations de base</h3>

      {/* Nom & Ville */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block font-medium mb-2 text-gray-700">Nom de l'hôtel *</label>
          <InputField
            type="text"
            name="nom"
            value={hotelData.nom}
            onChange={(e) => setHotelData({ ...hotelData, nom: e.target.value })}
            placeholder="Nom de l'hôtel"
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block font-medium mb-2 text-gray-700">Ville *</label>
          <InputField
            type="text"
            name="ville"
            value={hotelData.ville}
            onChange={(e) => setHotelData({ ...hotelData, ville: e.target.value })}
            placeholder="Ville"
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Pays & Adresse */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block font-medium mb-2 text-gray-700">Pays *</label>
          <InputField
            type="text"
            name="pays"
            value={hotelData.pays}
            onChange={(e) => setHotelData({ ...hotelData, pays: e.target.value })}
            placeholder="Pays"
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block font-medium mb-2 text-gray-700">Adresse *</label>
          <InputField
            type="text"
            name="adresse"
            value={hotelData.adresse}
            onChange={(e) => setHotelData({ ...hotelData, adresse: e.target.value })}
            placeholder="Adresse"
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Téléphone & Email */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block font-medium mb-2 text-gray-700">Téléphone</label>
          <InputField
            type="tel"
            name="telephone"
            value={hotelData.telephone || ""}
            onChange={(e) => setHotelData({ ...hotelData, telephone: e.target.value })}
            placeholder="Téléphone"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block font-medium mb-2 text-gray-700">Email</label>
          <InputField
            type="email"
            name="email"
            value={hotelData.email || ""}
            onChange={(e) => setHotelData({ ...hotelData, email: e.target.value })}
            placeholder="Email"
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block font-medium mb-2 text-gray-700">Description</label>
        <textarea
          name="description"
          value={hotelData.description || ""}
          onChange={(e) => setHotelData({ ...hotelData, description: e.target.value })}
          placeholder="Décrivez votre hôtel..."
          rows="4"
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Nombre d'étoiles */}
      <div>
        <label className="block font-medium mb-3 text-gray-700">Nombre d'étoiles *</label>
        <div className="flex gap-3 justify-center">{renderStars()}</div>
      </div>
    </div>
  );
};

export default Step1_BasicInfo;
