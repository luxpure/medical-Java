// HotelierConnect/src/components/ChannelManager/Dashboard.jsx
const ChannelManagerDashboard = () => {
  return (
    <div className="p-6 space-y-6">
      {/* En-tête avec statut global */}
      <div className="bg-white rounded-xl shadow-sm p-6 border">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Channel Manager</h1>
            <p className="text-gray-600 mt-1">
              Synchronisez vos chambres avec Booking.com, Expedia, etc.
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Statut global</div>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="font-semibold text-green-700">Tout est synchronisé</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cartes des canaux connectés */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Carte Booking.com */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img 
                src="/icons/booking-com.png" 
                alt="Booking.com" 
                className="w-10 h-10"
              />
              <div>
                <h3 className="font-semibold">Booking.com</h3>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-green-600">Connecté</span>
                </div>
              </div>
            </div>
            <Badge variant="success">15 chambres</Badge>
          </div>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Dernière synchro:</span>
              <span className="font-medium">Il y a 2 min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Réservations aujourd'hui:</span>
              <span className="font-medium text-green-600">3</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Taux d'occupation:</span>
              <span className="font-medium">78%</span>
            </div>
          </div>
          
          <Button className="w-full mt-4">Gérer la connexion</Button>
        </div>

        {/* Carte Expedia - Non connecté */}
        <div className="bg-white rounded-xl shadow-sm border p-6 border-dashed">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img 
                src="/icons/expedia.png" 
                alt="Expedia" 
                className="w-10 h-10 grayscale"
              />
              <div>
                <h3 className="font-semibold text-gray-400">Expedia</h3>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                  <span className="text-sm text-gray-400">Non connecté</span>
                </div>
              </div>
            </div>
            <Badge variant="secondary">0 chambre</Badge>
          </div>
          
          <div className="text-center py-4">
            <Tv className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm mb-4">
              Connectez-vous pour augmenter votre visibilité
            </p>
            <Button variant="outline" className="w-full">
              Connecter Expedia
            </Button>
          </div>
        </div>

        {/* Carte Airbnb */}
        <div className="bg-white rounded-xl shadow-sm border p-6 border-dashed">
          {/* Similaire à Expedia */}
        </div>
      </div>

      {/* Section Actions Rapides */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="font-semibold text-lg mb-4">Actions Rapides</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 border rounded-lg text-center hover:bg-gray-50">
            <Calendar className="w-6 h-6 mx-auto mb-2 text-blue-600" />
            <span className="text-sm font-medium">Fermer des dates</span>
          </button>
          <button className="p-4 border rounded-lg text-center hover:bg-gray-50">
            <TrendingUp className="w-6 h-6 mx-auto mb-2 text-green-600" />
            <span className="text-sm font-medium">Ajuster les prix</span>
          </button>
          <button className="p-4 border rounded-lg text-center hover:bg-gray-50">
            <BarChart3 className="w-6 h-6 mx-auto mb-2 text-purple-600" />
            <span className="text-sm font-medium">Voir les rapports</span>
          </button>
          <button className="p-4 border rounded-lg text-center hover:bg-gray-50">
            <Settings className="w-6 h-6 mx-auto mb-2 text-gray-600" />
            <span className="text-sm font-medium">Paramètres</span>
          </button>
        </div>
      </div>
    </div>
  );
};