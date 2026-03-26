import { useState } from 'react';
import { 
  Tv, 
  Plus, 
  Settings, 
  Activity, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Calendar,
  DollarSign,
  Users,
  Building,
  Eye,
  Edit,
  Trash2,
  Globe,
  Zap,
  BarChart3,
  Download,
  Upload,
  PlayCircle,
  Link,
  Copy,
  ArrowRight,
  Clock,
  Bell,
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  MapPin,
  Layers,
  Shield,
  FileText,
  Info
} from 'lucide-react';

const ChannelManager = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [configStep, setConfigStep] = useState(1);
  const [isConfigured, setIsConfigured] = useState(false);
  const [showNotifications, setShowNotifications] = useState(true);

  // Configuration AIOSell
  const [aiosellConfig, setAiosellConfig] = useState({
    hotelCode: '',
    apiKey: '',
    apiSecret: '',
    webhookUrl: 'https://votrepms.com/webhook/aiosell/hotel-123'
  });

  // Mapping des chambres
  const [roomMappings, setRoomMappings] = useState([
    { id: 1, pmsRoom: 'Standard Single', aiosellCode: 'STD-SGL', status: 'mapped' },
    { id: 2, pmsRoom: 'Standard Double', aiosellCode: 'STD-DBL', status: 'mapped' },
    { id: 3, pmsRoom: 'Suite Deluxe', aiosellCode: 'DLXS', status: 'mapped' },
    { id: 4, pmsRoom: 'Chambre Familiale', aiosellCode: '', status: 'unmapped' }
  ]);

  // Statistiques
  const stats = {
    activeChannels: 3,
    totalReservations: 47,
    totalRevenue: 45230,
    syncStatus: 'success',
    lastSync: 'Il y a 5 minutes'
  };

  // Canaux OTA
  const channels = [
    {
      id: 1,
      name: 'Booking.com',
      logo: '🏨',
      status: 'connected',
      reservations: 28,
      revenue: 25420,
      lastSync: 'Il y a 2 min',
      percentage: 60
    },
    {
      id: 2,
      name: 'Expedia',
      logo: '✈️',
      status: 'connected',
      reservations: 15,
      revenue: 15280,
      lastSync: 'Il y a 5 min',
      percentage: 32
    },
    {
      id: 3,
      name: 'Airbnb',
      logo: '🏡',
      status: 'connected',
      reservations: 4,
      revenue: 4530,
      lastSync: 'Il y a 8 min',
      percentage: 8
    },
    {
      id: 4,
      name: 'Agoda',
      logo: '🌏',
      status: 'pending',
      reservations: 0,
      revenue: 0,
      lastSync: 'Jamais',
      percentage: 0
    }
  ];

  // Logs récents
  const recentLogs = [
    { id: 1, type: 'reservation', icon: Calendar, message: 'Nouvelle réservation Booking.com', time: 'Il y a 10 min', status: 'success' },
    { id: 2, type: 'rate', icon: DollarSign, message: 'Tarifs synchronisés (10 types)', time: 'Il y a 25 min', status: 'success' },
    { id: 3, type: 'inventory', icon: Building, message: 'Disponibilités mises à jour', time: 'Il y a 1h', status: 'success' },
    { id: 4, type: 'error', icon: AlertTriangle, message: 'Échec sync - Suite Deluxe', time: 'Il y a 2h', status: 'error' }
  ];

  // Alertes actives
  const alerts = [
    { id: 1, type: 'error', message: 'Mapping manquant pour "Chambre Familiale"', action: 'Corriger' },
    { id: 2, type: 'warning', message: '15 chambres non synchronisées depuis 24h', action: 'Synchroniser' }
  ];

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Alertes en haut */}
      {!isConfigured && (
        <div className="bg-gradient-to-r from-orange-50 to-red-50 border-l-4 border-orange-500 p-6 rounded-lg">
          <div className="flex items-start">
            <AlertCircle className="h-6 w-6 text-orange-600 mr-4 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                🚀 Configuration AIOSell requise
              </h3>
              <p className="text-gray-700 mb-4">
                Pour commencer à utiliser le Channel Manager, vous devez d'abord configurer votre connexion avec AIOSell.
              </p>
              <button 
                onClick={() => setActiveTab('configuration')}
                className="flex items-center space-x-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold"
              >
                <PlayCircle className="h-5 w-5" />
                <span>Commencer la configuration</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alertes actives */}
      {isConfigured && showNotifications && alerts.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <Bell className="h-5 w-5 text-yellow-600 mt-1" />
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">
                  {alerts.length} alerte{alerts.length > 1 ? 's' : ''} nécessite{alerts.length > 1 ? 'nt' : ''} votre attention
                </h4>
                <div className="space-y-2">
                  {alerts.map(alert => (
                    <div key={alert.id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                      <span className="text-sm text-gray-700">{alert.message}</span>
                      <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                        {alert.action} →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={() => setShowNotifications(false)}>
              <XCircle className="h-5 w-5 text-gray-400 hover:text-gray-600" />
            </button>
          </div>
        </div>
      )}

      {/* Statut AIOSell */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-600 rounded-xl">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Connexion AIOSell</h3>
              <p className="text-sm text-gray-600">Channel Manager connecté et opérationnel</p>
            </div>
          </div>
          {isConfigured && (
            <div className="flex items-center space-x-2 px-4 py-2 bg-green-100 rounded-full">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="text-sm font-semibold text-green-700">Actif</span>
            </div>
          )}
        </div>

        {isConfigured && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="text-xs text-gray-500">Dernière sync</span>
              </div>
              <p className="text-lg font-bold text-gray-900">{stats.lastSync}</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Globe className="h-4 w-4 text-gray-500" />
                <span className="text-xs text-gray-500">Hotel Code</span>
              </div>
              <p className="text-lg font-bold text-gray-900">HTL-12345</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Shield className="h-4 w-4 text-gray-500" />
                <span className="text-xs text-gray-500">Statut API</span>
              </div>
              <p className="text-lg font-bold text-green-600">✓ Connectée</p>
            </div>
          </div>
        )}

        <div className="flex items-center space-x-3 mt-4">
          <button 
            onClick={() => setActiveTab('configuration')}
            className="flex items-center space-x-2 px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors border border-blue-200"
          >
            <Settings className="h-4 w-4" />
            <span className="text-sm font-medium">Configurer</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors border border-gray-200">
            <RefreshCw className="h-4 w-4" />
            <span className="text-sm font-medium">Synchroniser</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors border border-gray-200">
            <FileText className="h-4 w-4" />
            <span className="text-sm font-medium">Voir logs</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-sm text-green-600 font-medium">+12%</span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{stats.activeChannels}</h3>
          <p className="text-sm text-gray-600 mt-1">Canaux actifs</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-sm text-green-600 font-medium">+8%</span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{stats.totalReservations}</h3>
          <p className="text-sm text-gray-600 mt-1">Réservations ce mois</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-sm text-green-600 font-medium">+15%</span>
          </div>
          <h3 className="text-3xl font-bold text-gray-900">{stats.totalRevenue.toLocaleString()}</h3>
          <p className="text-sm text-gray-600 mt-1">Revenue MAD</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-orange-600" />
            </div>
            <CheckCircle className="h-5 w-5 text-green-500" />
          </div>
          <h3 className="text-3xl font-bold text-gray-900">72%</h3>
          <p className="text-sm text-gray-600 mt-1">Taux occupation</p>
        </div>
      </div>

      {/* Canaux OTA connectés */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Canaux de Distribution (OTA)</h2>
              <p className="text-sm text-gray-500 mt-1">Gérez vos connexions via AIOSell</p>
            </div>
            <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-5 w-5" />
              <span>Ajouter canal</span>
            </button>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {channels.map((channel) => (
            <div key={channel.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="text-5xl">{channel.logo}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-gray-900">{channel.name}</h3>
                      {channel.status === 'connected' ? (
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium flex items-center space-x-1">
                          <CheckCircle className="h-3 w-3" />
                          <span>Connecté</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium flex items-center space-x-1">
                          <AlertCircle className="h-3 w-3" />
                          <span>En attente</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Dernière sync: {channel.lastSync}
                    </p>
                    {channel.status === 'connected' && (
                      <div className="mt-2">
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{width: `${channel.percentage}%`}}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-600 font-medium">{channel.percentage}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-6 ml-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{channel.reservations}</p>
                    <p className="text-xs text-gray-500">Réservations</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{channel.revenue.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">MAD</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors" title="Paramètres">
                      <Settings className="h-5 w-5 text-gray-600" />
                    </button>
                    <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors" title="Synchroniser">
                      <RefreshCw className="h-5 w-5 text-gray-600" />
                    </button>
                    <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors" title="Voir détails">
                      <Eye className="h-5 w-5 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions rapides et Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Actions rapides */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">🚀 Actions Rapides</h3>
          <div className="space-y-3">
            <button 
              onClick={() => setActiveTab('sync')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-all border border-blue-200 group"
            >
              <div className="flex items-center space-x-3">
                <Upload className="h-5 w-5 text-blue-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Synchroniser Disponibilités</p>
                  <p className="text-xs text-gray-500">Mettre à jour l'inventaire</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
            </button>

            <button 
              onClick={() => setActiveTab('sync')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg hover:from-green-100 hover:to-green-200 transition-all border border-green-200 group"
            >
              <div className="flex items-center space-x-3">
                <DollarSign className="h-5 w-5 text-green-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Mettre à jour Tarifs</p>
                  <p className="text-xs text-gray-500">Synchroniser les prix</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-green-600 group-hover:translate-x-1 transition-transform" />
            </button>

            <button 
              onClick={() => setActiveTab('mapping')}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg hover:from-purple-100 hover:to-purple-200 transition-all border border-purple-200 group"
            >
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-purple-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Gérer Mapping</p>
                  <p className="text-xs text-gray-500">Chambres et tarifs</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-purple-600 group-hover:translate-x-1 transition-transform" />
            </button>

            <button className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg hover:from-orange-100 hover:to-orange-200 transition-all border border-orange-200 group">
              <div className="flex items-center space-x-3">
                <Download className="h-5 w-5 text-orange-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Exporter Rapport</p>
                  <p className="text-xs text-gray-500">Données du mois</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-orange-600 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Activité récente */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">📋 Activité Récente</h3>
            <button 
              onClick={() => setActiveTab('logs')}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Voir tout →
            </button>
          </div>
          <div className="space-y-3">
            {recentLogs.map((log) => {
              const IconComponent = log.icon;
              return (
                <div key={log.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className={`p-2 rounded-lg ${
                    log.status === 'success' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <IconComponent className={`h-4 w-4 ${
                      log.status === 'success' ? 'text-green-600' : 'text-red-600'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{log.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{log.time}</p>
                  </div>
                  {log.status === 'success' ? (
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const renderConfiguration = () => (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
              configStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              1
            </div>
            <div className={`h-1 w-24 ${configStep >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
              configStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              2
            </div>
            <div className={`h-1 w-24 ${configStep >= 3 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
              configStep >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              3
            </div>
          </div>
        </div>

        {/* Étape 1: Credentials */}
        {configStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Étape 1 : Connexion AIOSell</h2>
              <p className="text-gray-600">Entrez vos identifiants AIOSell pour connecter votre hôtel</p>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
              <div className="flex items-start">
                <Info className="h-5 w-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="font-semibold mb-1">Vous n'avez pas encore de compte AIOSell ?</p>
                  <p>Créez votre compte sur <a href="https://aiosell.com" target="_blank" rel="noopener noreferrer" className="underline font-medium">aiosell.com</a> puis revenez ici avec vos credentials.</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Hotel Code AIOSell *
                </label>
                <input
                  type="text"
                  value={aiosellConfig.hotelCode}
                  onChange={(e) => setAiosellConfig({...aiosellConfig, hotelCode: e.target.value})}
                  placeholder="Ex: HTL-12345"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  API Key *
                </label>
                <input
                  type="text"
                  value={aiosellConfig.apiKey}
                  onChange={(e) => setAiosellConfig({...aiosellConfig, apiKey: e.target.value})}
                  placeholder="ak_live_..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  API Secret *
                </label>
                <input
                  type="password"
                  value={aiosellConfig.apiSecret}
                  onChange={(e) => setAiosellConfig({...aiosellConfig, apiSecret: e.target.value})}
                  placeholder="••••••••••••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <button className="flex items-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors border border-gray-300">
                <Shield className="h-5 w-5" />
                <span className="font-medium">Tester la connexion</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className="px-6 py-3 text-gray-700 hover:text-gray-900 font-medium"
              >
                ← Retour au dashboard
              </button>
              <button 
                onClick={() => setConfigStep(2)}
                className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <span>Suivant : Configuration Webhook</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Étape 2: Webhook Configuration */}
        {configStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Étape 2 : Webhook de réception</h2>
              <p className="text-gray-600">Configurez la réception automatique des réservations</p>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-yellow-900">
                  <p className="font-semibold mb-1">Action manuelle requise !</p>
                  <p>Copiez cette URL dans votre dashboard AIOSell pour recevoir les réservations.</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Votre URL Webhook
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={aiosellConfig.webhookUrl}
                    readOnly
                    className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900"
                  />
                  <button 
                    onClick={() => navigator.clipboard.writeText(aiosellConfig.webhookUrl)}
                    className="flex items-center space-x-2 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    <Copy className="h-4 w-4" />
                    <span className="text-sm font-medium">Copier</span>
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Cette URL est unique à votre hôtel. Les réservations seront envoyées ici par AIOSell.
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-3">📋 Instructions :</h4>
                <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                  <li>Connectez-vous à votre compte AIOSell</li>
                  <li>Allez dans <span className="font-mono bg-gray-200 px-2 py-1 rounded">Settings → Integrations → PMS</span></li>
                  <li>Collez cette URL dans le champ "Webhook URL"</li>
                  <li>Cliquez sur "Save"</li>
                </ol>
              </div>

              <button className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">J'ai configuré le webhook</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <button 
                onClick={() => setConfigStep(1)}
                className="flex items-center space-x-2 px-6 py-3 text-gray-700 hover:text-gray-900 font-medium"
              >
                <ArrowRight className="h-5 w-5 rotate-180" />
                <span>Étape précédente</span>
              </button>
              <button 
                onClick={() => setConfigStep(3)}
                className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <span>Suivant : Paramètres avancés</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* Étape 3: Settings */}
        {configStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Étape 3 : Paramètres avancés</h2>
              <p className="text-gray-600">Configurez le comportement de synchronisation</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <input 
                    type="checkbox" 
                    id="auto-sync-inventory" 
                    className="h-5 w-5 text-blue-600 rounded"
                    defaultChecked
                  />
                  <label htmlFor="auto-sync-inventory" className="flex-1">
                    <p className="font-medium text-gray-900">Synchronisation automatique des disponibilités</p>
                    <p className="text-sm text-gray-500">Mettre à jour les OTAs après chaque réservation</p>
                  </label>
                </div>

                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <input 
                    type="checkbox" 
                    id="auto-sync-rates" 
                    className="h-5 w-5 text-blue-600 rounded"
                    defaultChecked
                  />
                  <label htmlFor="auto-sync-rates" className="flex-1">
                    <p className="font-medium text-gray-900">Synchronisation automatique des tarifs</p>
                    <p className="text-sm text-gray-500">Propager les changements de prix automatiquement</p>
                  </label>
                </div>

                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <input 
                    type="checkbox" 
                    id="email-notifications" 
                    className="h-5 w-5 text-blue-600 rounded"
                    defaultChecked
                  />
                  <label htmlFor="email-notifications" className="flex-1">
                    <p className="font-medium text-gray-900">Notifications email pour nouvelles réservations</p>
                    <p className="text-sm text-gray-500">Recevoir un email pour chaque réservation OTA</p>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Fréquence de synchronisation planifiée
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option>Toutes les heures</option>
                  <option>Toutes les 2 heures</option>
                  <option>Toutes les 4 heures</option>
                  <option>Toutes les 6 heures</option>
                  <option>Toutes les 12 heures</option>
                  <option>Tous les jours</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <button 
                onClick={() => setConfigStep(2)}
                className="flex items-center space-x-2 px-6 py-3 text-gray-700 hover:text-gray-900 font-medium"
              >
                <ArrowRight className="h-5 w-5 rotate-180" />
                <span>Étape précédente</span>
              </button>
              <button 
                onClick={() => {
                  setIsConfigured(true);
                  setConfigStep(1);
                  setActiveTab('dashboard');
                }}
                className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <CheckCircle className="h-5 w-5" />
                <span>Terminer la configuration</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderRoomMapping = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">🗺️ Mapping des Types de Chambres</h2>
            <p className="text-gray-600 mt-1">
              Reliez vos chambres PMS avec les codes AIOSell. Cette étape est essentielle.
            </p>
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <RefreshCw className="h-5 w-5" />
            <span>Rafraîchir codes</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Chambre dans votre PMS</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Code AIOSell</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Statut</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {roomMappings.map((room) => (
                <tr key={room.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-3">
                      <Building className="h-5 w-5 text-gray-400" />
                      <span className="font-medium text-gray-900">{room.pmsRoom}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <select 
                      value={room.aiosellCode}
                      onChange={(e) => {
                        const updated = roomMappings.map(r => 
                          r.id === room.id ? {...r, aiosellCode: e.target.value, status: e.target.value ? 'mapped' : 'unmapped'} : r
                        );
                        setRoomMappings(updated);
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Sélectionner...</option>
                      <option value="STD-SGL">STD-SGL (Standard Single)</option>
                      <option value="STD-DBL">STD-DBL (Standard Double)</option>
                      <option value="DLXS">DLXS (Deluxe Suite)</option>
                      <option value="PRST">PRST (President Suite)</option>
                      <option value="FAM">FAM (Family Room)</option>
                    </select>
                  </td>
                  <td className="py-4 px-4">
                    {room.status === 'mapped' ? (
                      <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Mappé
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Non mappé
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                        <RefreshCw className="h-4 w-4 text-gray-600" />
                      </button>
                      <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                        <Eye className="h-4 w-4 text-gray-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button className="flex items-center space-x-2 px-4 py-2 text-blue-600 hover:text-blue-700 font-medium">
            <Plus className="h-5 w-5" />
            <span>Ajouter une chambre</span>
          </button>
          <button className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold">
            Sauvegarder tous les mappings
          </button>
        </div>
      </div>
    </div>
  );

  const renderSyncPage = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Synchronisation Disponibilités */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Building className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">📅 Disponibilités (Inventory)</h3>
              <p className="text-sm text-gray-500">Synchroniser l'inventaire des chambres</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Période</label>
              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  defaultValue="2024-02-01"
                />
                <span className="text-gray-500">à</span>
                <input
                  type="date"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  defaultValue="2024-02-29"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Chambres</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option>Toutes les chambres</option>
                <option>Standard Single</option>
                <option>Standard Double</option>
                <option>Suite Deluxe</option>
              </select>
            </div>

            <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-semibold">
              <Upload className="h-5 w-5" />
              <span>Synchroniser Disponibilités</span>
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500">Dernière synchronisation</p>
            <p className="font-medium text-gray-900">14:30 - ✓ Succès (45 jours envoyés)</p>
          </div>
        </div>

        {/* Synchronisation Tarifs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">💰 Tarifs (Rates)</h3>
              <p className="text-sm text-gray-500">Synchroniser les plans tarifaires</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Période</label>
              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  defaultValue="2024-02-01"
                />
                <span className="text-gray-500">à</span>
                <input
                  type="date"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  defaultValue="2024-02-29"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Plans tarifaires</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option>Tous les plans tarifaires</option>
                <option>Tarif Standard</option>
                <option>Tarif Early Bird</option>
                <option>Tarif Non-Remboursable</option>
              </select>
            </div>

            <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all font-semibold">
              <Upload className="h-5 w-5" />
              <span>Synchroniser Tarifs</span>
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500">Dernière synchronisation</p>
            <p className="font-medium text-gray-900">14:20 - ✓ Succès (90 tarifs)</p>
          </div>
        </div>
      </div>

      {/* Synchronisation Complète */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg">
              <Zap className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">⚡ Synchronisation Complète</h3>
              <p className="text-sm text-gray-500">Toutes les données en une seule opération</p>
            </div>
          </div>
          <div className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
            ⚠️ Attention
          </div>
        </div>

        <p className="text-gray-700 mb-6">
          Cette opération va synchroniser toutes les données avec AIOSell : 
          disponibilités, tarifs et restrictions. L'opération peut prendre plusieurs minutes.
        </p>

        <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-semibold">
          <Zap className="h-5 w-5" />
          <span>Démarrer la synchronisation complète</span>
        </button>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Disponibilités à synchroniser</p>
            <p className="font-bold text-gray-900 text-xl">45 jours</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Tarifs à synchroniser</p>
            <p className="font-bold text-gray-900 text-xl">90 tarifs</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Temps estimé</p>
            <p className="font-bold text-gray-900 text-xl">2-3 minutes</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLogsPage = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">📊 Logs de Synchronisation</h2>
            <p className="text-gray-600 mt-1">Historique des synchronisations avec AIOSell</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <select className="px-3 py-2 border border-gray-300 rounded-lg">
              <option>Type: Tous</option>
              <option>Disponibilités</option>
              <option>Tarifs</option>
              <option>Réservations</option>
            </select>
            <select className="px-3 py-2 border border-gray-300 rounded-lg">
              <option>Statut: Tous</option>
              <option>Succès</option>
              <option>Échec</option>
            </select>
            <select className="px-3 py-2 border border-gray-300 rounded-lg">
              <option>Période: 7 jours</option>
              <option>30 jours</option>
              <option>3 mois</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {/* Log 1 */}
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Building className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">✓ 2024-01-15 14:35:22 - Inventory Push</p>
                  <p className="text-sm text-gray-700 mt-1">Type: Disponibilités • Chambre: Standard Double</p>
                  <p className="text-sm text-gray-700">Date: 2024-02-15 • Disponibilité: 8 → 7 chambres</p>
                  <p className="text-sm text-green-600 font-medium mt-1">Statut: ✓ Succès</p>
                </div>
              </div>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Voir détails
              </button>
            </div>
          </div>

          {/* Log 2 */}
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">✓ 2024-01-15 14:30:11 - Reservation Received</p>
                  <p className="text-sm text-gray-700 mt-1">Type: Nouvelle réservation • Source: Booking.com</p>
                  <p className="text-sm text-gray-700">Réservation #: BK-789456 • Chambre: Standard Double</p>
                  <p className="text-sm text-green-600 font-medium mt-1">Statut: ✓ Importée et créée</p>
                </div>
              </div>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Voir réservation
              </button>
            </div>
          </div>

          {/* Log 3 - Error */}
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">⚠ 2024-01-15 13:15:33 - Inventory Push</p>
                  <p className="text-sm text-gray-700 mt-1">Type: Disponibilités • Chambre: Suite Deluxe</p>
                  <p className="text-sm text-red-600 font-medium mt-1">Statut: ⚠ Échec - Room code introuvable</p>
                  <p className="text-sm text-gray-700">Erreur: "Room code DLXS2 not found in AIOSell"</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700">
                  Réessayer
                </button>
                <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700">
                  Corriger mapping
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            Affichage des 10 derniers logs
          </div>
          <div className="flex items-center space-x-2">
            <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
              ◀ Précédent
            </button>
            <span className="text-sm text-gray-700">Page 1/5</span>
            <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
              Suivant ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl">
            <Tv className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Channel Manager</h1>
            <p className="text-gray-600">Connectez et gérez vos OTAs via AIOSell</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-colors border border-gray-300">
            <BarChart3 className="h-5 w-5" />
            <span className="font-medium">Rapport détaillé</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all">
            <Plus className="h-5 w-5" />
            <span className="font-semibold">Nouveau canal</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-3 rounded-lg font-medium transition-colors ${
            activeTab === 'dashboard'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>Dashboard</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('configuration')}
          className={`px-4 py-3 rounded-lg font-medium transition-colors ${
            activeTab === 'configuration'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Configuration</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('mapping')}
          className={`px-4 py-3 rounded-lg font-medium transition-colors ${
            activeTab === 'mapping'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Mapping</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('sync')}
          className={`px-4 py-3 rounded-lg font-medium transition-colors ${
            activeTab === 'sync'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            <RefreshCw className="h-5 w-5" />
            <span>Synchronisation</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-3 rounded-lg font-medium transition-colors ${
            activeTab === 'logs'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Logs & Historique</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('reservations')}
          className={`px-4 py-3 rounded-lg font-medium transition-colors ${
            activeTab === 'reservations'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Réservations OTA</span>
          </div>
        </button>
      </div>

      {/* Main Content */}
      <div>
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'configuration' && renderConfiguration()}
        {activeTab === 'mapping' && renderRoomMapping()}
        {activeTab === 'sync' && renderSyncPage()}
        {activeTab === 'logs' && renderLogsPage()}
        {activeTab === 'reservations' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">📅 Réservations OTA</h2>
                <p className="text-gray-600 mt-1">Réservations reçues via AIOSell</p>
              </div>
              <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-medium">
                {stats.totalReservations} réservations ce mois
              </div>
            </div>
            
            <div className="text-center py-12 text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg">Page des réservations OTA en développement</p>
              <p className="text-sm mt-2">Cette fonctionnalité sera bientôt disponible</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
        <p>Channel Manager AIOSell • Version 2.1.0 • Pour toute assistance, contactez notre support</p>
        <p className="mt-1">© 2024 Votre PMS. Tous droits réservés.</p>
      </div>
    </div>
  );
};

export default ChannelManager;