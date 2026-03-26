import { memo, useMemo, useCallback } from 'react';
import { useNavigate } from "react-router-dom";
import { Search, Loader, AlertCircle, X } from 'lucide-react';
import DateInput from './components/DateInput';
import TravelersSelector from './components/TravelersSelector';

const SearchBarBookingEngine = memo(({
  searchParams,
  loading,
  error,
  hotelData,
  handleInputChange,
  handleSearch,
  setError
}) => {
  const navigate = useNavigate();

  const minCheckOutDate = useMemo(() => {
    if (!searchParams.check_in) {
      return new Date().toISOString().split('T')[0];
    }
    
    // ✅ Ajouter un jour à la date de check-in pour le check-out minimum
    const checkInDate = new Date(searchParams.check_in + 'T00:00:00');
    checkInDate.setDate(checkInDate.getDate() + 1);
    
    const year = checkInDate.getFullYear();
    const month = String(checkInDate.getMonth() + 1).padStart(2, '0');
    const day = String(checkInDate.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }, [searchParams.check_in]);

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const handleErrorClose = useCallback(() => setError(null), [setError]);
  
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    
    // ✅ Validation des dates
    if (!searchParams.check_in || !searchParams.check_out) {
      setError('Veuillez sélectionner les dates d\'arrivée et de départ');
      return;
    }

    const checkIn = new Date(searchParams.check_in + 'T00:00:00');
    const checkOut = new Date(searchParams.check_out + 'T00:00:00');

    if (checkOut <= checkIn) {
      setError('La date de départ doit être après la date d\'arrivée');
      return;
    }

    const query = new URLSearchParams({
      check_in: searchParams.check_in,
      check_out: searchParams.check_out,
      adults: searchParams.adults,
      children: searchParams.children
    }).toString();
    
    handleSearch();
    navigate(`/booking/${hotelData.hotel.slug}?${query}`);
  }, [handleSearch, searchParams, hotelData.hotel, navigate, setError]);

  const welcomeMessage = hotelData?.hotel?.nom
    ? `Bienvenue à l'hôtel ${hotelData.hotel.nom}`
    : 'Trouvez Votre Chambre Idéale';

  return (
    <div 
      id="search-bar" 
      className="relative min-h-[450px] bg-gradient-to-br from-blue-900 via-purple-900 to-teal-900"
    >
      {/* Background animé */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-600/20 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2000')] bg-cover bg-center mix-blend-overlay opacity-10"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* En-tête */}
        <div className="text-center mb-6">          
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
            {welcomeMessage}
          </h2>
          <p className="text-lg md:text-xl text-blue-100/80 max-w-2xl mx-auto leading-relaxed">
            Découvrez le confort exceptionnel qui vous attend. Réservez dès maintenant votre séjour inoubliable.
          </p>
        </div>

        {/* Formulaire de recherche - Carte élégante */}
        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/20 p-6 max-w-7xl mx-auto">
          {error && (
            <div className="mb-6 bg-red-500/10 backdrop-blur-sm border border-red-500/20 text-red-100 px-6 py-4 rounded-2xl flex items-center justify-between animate-fade-in">
              <div className="flex items-center space-x-3">
                <AlertCircle className="h-5 w-5 text-red-300 flex-shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </div>
              <button 
                type="button"
                onClick={handleErrorClose}
                className="text-red-300 hover:text-red-100 transition-colors duration-200 p-1 rounded-lg hover:bg-red-500/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-11 gap-6">
              <DateInput
                label="Arrivée"
                name="check_in"
                value={searchParams.check_in}
                minDate={today}
                iconColor="text-blue-300"
                gradientFrom="from-blue-500"
                gradientTo="to-teal-500"
                onChange={handleInputChange}
              />

              <DateInput
                label="Départ"
                name="check_out"
                value={searchParams.check_out}
                minDate={minCheckOutDate}
                iconColor="text-teal-300"
                gradientFrom="from-teal-500"
                gradientTo="to-purple-500"
                onChange={handleInputChange}
              />
              
              <TravelersSelector 
                searchParams={searchParams}
                handleInputChange={handleInputChange}
              />

              <div className="lg:col-span-2 flex items-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full group relative bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-600 hover:to-teal-600 text-white py-4 px-8 rounded-2xl font-semibold shadow-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                  
                  <div className="relative flex items-center justify-center space-x-3">
                    {loading ? (
                      <>
                        <Loader className="h-5 w-5 animate-spin" />
                        <span>Recherche...</span>
                      </>
                    ) : (
                      <>
                        <Search className="h-5 w-5" />
                        <span className="font-bold">Rechercher</span>
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
});

SearchBarBookingEngine.displayName = 'SearchBarBookingEngine';
export default SearchBarBookingEngine;