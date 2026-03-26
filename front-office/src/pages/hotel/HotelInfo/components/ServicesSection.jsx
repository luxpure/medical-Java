// components/hotel/HotelInfo/components/ServicesSection.jsx
import React from 'react';

const ServicesSection = ({
  title,
  items = [],
  selectedItems = [],
  onSelectionChange,
  isEditing,
  color = 'blue'
}) => {
  const colorConfig = {
    blue: {
      bg: 'bg-blue-50',
      dot: 'bg-blue-500',
      text: 'text-blue-600'
    },
    green: {
      bg: 'bg-green-50',
      dot: 'bg-green-500',
      text: 'text-green-600'
    }
  };

  const config = colorConfig[color] || colorConfig.blue;

  const handleToggle = (itemId) => {
    if (isEditing) {
      const newSelection = selectedItems.includes(itemId)
        ? selectedItems.filter(id => id !== itemId)
        : [...selectedItems, itemId];
      onSelectionChange(newSelection);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>

      {isEditing ? (
        // Mode édition
        <div className="grid grid-cols-1 gap-3 max-h-80 overflow-y-auto p-1">
          {items.map((item) => (
            <div key={item.id} className="flex items-center">
              <label className="flex items-center cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors w-full">
                <input
                  type="checkbox"
                  checked={selectedItems.includes(item.id)}
                  onChange={() => handleToggle(item.id)}
                  className={`h-5 w-5 ${config.text} rounded focus:ring-${color}-500 mr-3`}
                />
                <span className="text-sm text-gray-700">{item.nom}</span>
              </label>
            </div>
          ))}
        </div>
      ) : (
        // Mode lecture
        <div className="grid grid-cols-1 gap-2">
          {items.length > 0 ? (
            items
              .filter(item => selectedItems.includes(item.id))
              .map((item) => (
                <div key={item.id} className={`flex items-center text-sm text-gray-700 p-2 ${config.bg} rounded-lg`}>
                  <span className={`w-2 h-2 ${config.dot} rounded-full mr-3`}></span>
                  {item.nom}
                </div>
              ))
          ) : (
            <p className="text-sm text-gray-500 p-2">Aucun élément enregistré</p>
          )}
        </div>
      )}
    </div>
  );
};

export default ServicesSection;