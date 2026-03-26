const Step4_Regles = ({ hotelData, setHotelData }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <h3 className="text-xl font-semibold text-gray-800 mb-2">Règles de la maison</h3>

      {/* Check-in et Check-out */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="flex flex-col">
          <label className="mb-2 font-medium text-gray-700">Heure de Check-in</label>
          <input
            type="time"
            value={hotelData.checkIn || ""}
            onChange={(e) =>
              setHotelData((prev) => ({ ...prev, checkIn: e.target.value }))
            }
            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        <div className="flex flex-col">
          <label className="mb-2 font-medium text-gray-700">Heure de Check-out</label>
          <input
            type="time"
            value={hotelData.checkOut || ""}
            onChange={(e) =>
              setHotelData((prev) => ({ ...prev, checkOut: e.target.value }))
            }
            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Acceptez-vous les animaux domestiques ? */}
      <h3 className="font-semibold mb-3 text-gray-700">Acceptez-vous les animaux domestiques ?</h3>
      <div className="flex gap-6">
        <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-indigo-50 transition-colors duration-200">
          <input
            type="radio"
            name="animaux"
            value="oui"
            checked={hotelData.animaux === "oui"}
            onChange={() =>
              setHotelData((prev) => ({ ...prev, animaux: "oui" }))
            }
            className="w-5 h-5 text-indigo-600"
          />
          Oui
        </label>
        <label className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-indigo-50 transition-colors duration-200">
          <input
            type="radio"
            name="animaux"
            value="non"
            checked={hotelData.animaux === "non"}
            onChange={() =>
              setHotelData((prev) => ({ ...prev, animaux: "non" }))
            }
            className="w-5 h-5 text-indigo-600"
          />
          Non
        </label>
      </div>
    </div>
  );
};

export default Step4_Regles;