// components/hotel/RoomManagement/components/RoomTable/RoomTable.jsx
import React, { memo } from 'react';
import {Home,Bed,Users,DollarSign,Ruler,MapPin,Edit3,Trash2,CheckCircle,XCircle,Settings,Image} from 'lucide-react';
import DataTable from '../../../../../../components/common/UI/DataTable';
import RoomTableLoading from './RoomTableLoading';
const RoomTable = memo(({
  rooms = [],
  filteredRooms = [],
  isLoading,
  onEditRoom,
  onDeleteRoom,
  onAddRoom,
  getStatutColor
}) => {

  /* =======================
     COLUMNS (RESPONSIVE)
  ======================== */
  const columns = [
    { header: 'Chambre' },
    { header: 'Type', className: 'hidden md:table-cell' },
    { header: 'Capacité', className: 'hidden lg:table-cell' },
    { header: 'Prix / nuit', className: 'hidden md:table-cell' },
    { header: 'Superficie', className: 'hidden xl:table-cell' },
    { header: 'Statut' },
    { header: 'Actions', className: 'text-right' }
  ];
  /* =======================
     LOADING STATE ✅
  ======================== */
  if (isLoading) {
    return <RoomTableLoading columns={columns} />;
  }

  /* =======================
     HELPERS
  ======================== */
  const getStatutIcon = (statut) => {
    switch (statut) {
      case 'disponible': return <CheckCircle className="h-4 w-4" />;
      case 'reservee':
      case 'occupée': return <XCircle className="h-4 w-4" />;
      case 'maintenance': return <Settings className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  /* =======================
     ROW RENDER
  ======================== */
  const renderRow = (room) => {
    const mainImage =
      room.images?.find(img => img.is_principale) || room.images?.[0];

    return (
      <tr
        key={room.chambre_id}
        className="hover:bg-gray-50 transition-colors"
      >
        {/* Chambre */}
        <td className="px-3 py-3">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {mainImage ? (
                <div className="relative">
                  <img
                    src={mainImage.image_url}
                    alt={`Chambre ${room.numero_chambre}`}
                    className="h-9 w-9 rounded-lg object-cover border"
                  />
                  {mainImage.is_principale && (
                    <span className="absolute -top-1 -right-1 bg-blue-500 p-1 rounded-full">
                      <Image className="h-2 w-2 text-white" />
                    </span>
                  )}
                </div>
              ) : (
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Bed className="h-4 w-4 text-blue-600" />
                </div>
              )}
            </div>

            <div className="ml-3">
              <div className="text-sm font-medium text-gray-900">
                {room.numero_chambre}
              </div>
              <div className="text-xs text-gray-500 flex items-center mt-1">
                <MapPin className="h-3 w-3 mr-1" />
                Étage {room.numero_chambre?.charAt(0)}
              </div>
            </div>
          </div>
        </td>

        {/* Type */}
        <td className="px-6 py-4 hidden md:table-cell">
          <div className="text-sm font-medium text-gray-900">
            {room.type_chambre?.nom}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {room.equipements?.slice(0, 2).map(eq => eq.nom).join(' • ')}
            {room.equipements?.length > 2 && (
              <span className="text-blue-500 ml-1">
                +{room.equipements.length - 2}
              </span>
            )}
          </div>
        </td>

        {/* Capacité */}
        <td className="px-6 py-4 hidden lg:table-cell">
          <div className="flex items-center text-sm text-gray-900">
            <Users className="h-4 w-4 mr-2 text-gray-500" />
            {room.capacite}
          </div>
        </td>

        {/* Prix */}
        <td className="px-6 py-4 hidden md:table-cell">
          <div className="flex items-center font-medium text-gray-900">
            <DollarSign className="h-4 w-4 mr-1 text-green-500" />
            {room.prix_nuitee} €
          </div>
        </td>

        {/* Superficie */}
        <td className="px-6 py-4 hidden xl:table-cell">
          <div className="flex items-center text-sm text-gray-900">
            <Ruler className="h-4 w-4 mr-1 text-gray-500" />
            {room.superficie} m²
          </div>
        </td>

        {/* Statut */}
        <td className="px-6 py-4">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatutColor(
              room.statut
            )}`}
          >
            {getStatutIcon(room.statut)}
            <span className="ml-1 capitalize">{room.statut}</span>
          </span>
        </td>

        {/* Actions */}
        <td className="px-6 py-4 text-right">
          <div className="flex justify-end gap-2">
            <button
              onClick={() => onEditRoom(room)}
              className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDeleteRoom(room.chambre_id)}
              className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  /* =======================
     EMPTY STATE
  ======================== */
  if (!filteredRooms.length) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border px-6 py-24 text-center">
        <Home className="h-12 w-12 mx-auto text-gray-300 mb-4" />
        <p className="text-lg text-gray-600 mb-2">Aucune chambre trouvée</p>
        <p className="text-sm text-gray-500 mb-4">
          {rooms.length === 0
            ? "Commencez par ajouter votre première chambre"
            : "Aucune chambre ne correspond à vos critères"}
        </p>
        <button
          onClick={onAddRoom}
          className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
        >
          Ajouter une chambre
        </button>
      </div>
    );
  }

  /* =======================
     TABLE
  ======================== */
  return (
    <DataTable
      columns={columns}
      data={rooms}
      loading={isLoading}
      renderRow={renderRow}
      emptyMessage="Aucune chambre disponible"
      className="rounded-2xl shadow-sm border border-gray-100"
    />
  );
});

RoomTable.displayName = 'RoomTable';
export default RoomTable;
