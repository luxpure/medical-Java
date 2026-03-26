const Step2_Equipements = ({ hotelData, setHotelData, equipementsList }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Quels équipements proposez-vous ?</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {equipementsList.map((e) => (
          <label key={e.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-indigo-50 transition-colors duration-200">
            <input
              type="checkbox"
              checked={hotelData.equipements.includes(e.id)}
              onChange={() =>
                setHotelData((prev) => ({
                  ...prev,
                  equipements: prev.equipements.includes(e.id)
                    ? prev.equipements.filter((id) => id !== e.id)
                    : [...prev.equipements, e.id],
                }))
              }
              className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
            />
            <span className="text-gray-700">{e.nom}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default Step2_Equipements;