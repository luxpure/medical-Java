import React, { useEffect, useRef } from 'react';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';

const LocationMap = ({ coordonnees, nom, adresse }) => {
  const mapRef = useRef(null);
  const hasCoordinates = coordonnees?.lat && coordonnees?.lng;

  useEffect(() => {
    if (!hasCoordinates || !mapRef.current) return;

    // Charger Leaflet dynamiquement
    const loadLeaflet = async () => {
      try {
        // Importation dynamique de Leaflet
        const L = await import('leaflet');
        await import('leaflet/dist/leaflet.css');

        // Supprimer la carte existante
        if (mapRef.current._leaflet_id) {
          mapRef.current._leaflet_id = null;
        }

        // Initialiser la carte
        const map = L.map(mapRef.current).setView([coordonnees.lat, coordonnees.lng], 15);

        // Ajouter les tuiles OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        // Ajouter un marqueur
        const customIcon = L.divIcon({
          html: `<div class="w-6 h-6 bg-blue-600 border-2 border-white rounded-full shadow-lg"></div>`,
          className: 'custom-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        L.marker([coordonnees.lat, coordonnees.lng], { icon: customIcon })
          .addTo(map)
          .bindPopup(`<strong>${nom}</strong><br>${adresse}`)
          .openPopup();

        // Nettoyage
        return () => {
          if (map) {
            map.remove();
          }
        };
      } catch (error) {
        console.error('Erreur chargement carte:', error);
      }
    };

    loadLeaflet();
  }, [coordonnees, nom, adresse, hasCoordinates]);

  const openInGoogleMaps = () => {
    if (hasCoordinates) {
      const url = `https://www.google.com/maps/search/?api=1&query=${coordonnees.lat},${coordonnees.lng}`;
      window.open(url, '_blank');
    } else {
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`;
      window.open(url, '_blank');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Emplacement</h2>
      
      {/* Carte Leaflet */}
      <div className="w-full h-64 rounded-lg overflow-hidden mb-4 border border-gray-200">
        {hasCoordinates ? (
          <div 
            ref={mapRef}
            className="w-full h-full"
            style={{ minHeight: '256px' }}
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 font-medium">{nom}</p>
              <p className="text-sm text-gray-500">
                {adresse || 'Aucune adresse disponible'}
              </p>
              {!hasCoordinates && (
                <p className="text-xs text-gray-400 mt-2">
                  Coordonnées GPS non disponibles
                </p>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Informations d'adresse */}
      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-start">
          <MapPin className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
          <div>
            <p className="font-medium text-gray-900">{nom}</p>
            <p className="text-sm text-gray-600 mt-1">{adresse}</p>
            {hasCoordinates && (
              <p className="text-xs text-gray-500 mt-1">
                Coordonnées : {coordonnees.lat.toFixed(6)}, {coordonnees.lng.toFixed(6)}
              </p>
            )}
          </div>
        </div>
      </div>
      
      <button 
        onClick={openInGoogleMaps}
        disabled={!hasCoordinates && !adresse}
        className={`w-full font-medium py-3 rounded-lg transition-colors flex items-center justify-center ${
          hasCoordinates || adresse
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        <Navigation className="w-5 h-5 mr-2" />
        Ouvrir dans Google Maps
        <ExternalLink className="w-4 h-4 ml-2" />
      </button>
    </div>
  );
};

export default LocationMap;