const Step3_Services = ({ hotelData, setHotelData, servicesList }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Services proposés par votre hôtel</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {servicesList.map((s) => (
          <label key={s.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-indigo-50 transition-colors duration-200">
            <input
              type="checkbox"
              checked={hotelData.services.includes(s.id)}
              onChange={() =>
                setHotelData((prev) => ({
                  ...prev,
                  services: prev.services.includes(s.id)
                    ? prev.services.filter((id) => id !== s.id)
                    : [...prev.services, s.id],
                }))
              }
              className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
            />
            <span className="text-gray-700">{s.nom}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default Step3_Services;