import React from 'react';
import RoomCard from './RoomCard';

const RoomsList = ({ chambres, selectedRoom, onSelectRoom, nombreNuits }) => {
  if (!chambres || chambres.length === 0) {
    return (
      <div className="bg-gray-50 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Chambres disponibles</h2>
        <p className="text-gray-600 text-center py-8">Aucune chambre disponible pour le moment</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Chambres disponibles</h2>
      
      <div className="space-y-4">
        {chambres.map(room => (
          <RoomCard
            key={room.id}
            room={room}
            onSelect={onSelectRoom}
            isSelected={selectedRoom?.id === room.id}
            nombreNuits={nombreNuits}
          />
        ))}
      </div>
    </div>
  );
};

export default RoomsList;