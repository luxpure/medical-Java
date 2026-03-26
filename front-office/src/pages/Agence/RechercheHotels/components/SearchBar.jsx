import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { MapPin, Calendar, Users, Search, ChevronDown, Plus, Minus } from 'lucide-react';

const SearchBar = ({ searchParams, setSearchParams, onSearch, isLoading }) => {
  const [localParams, setLocalParams] = useState(searchParams);
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const [dateError, setDateError] = useState('');

  useEffect(() => {
    setLocalParams(searchParams);
  }, [searchParams]);

  const validateDates = useCallback((start, end) => {
    if (!start || !end) return '';
    
    const startDate = new Date(start);
    const endDate = new Date(end);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      return 'La date d\'arrivée ne peut pas être dans le passé';
    }
    if (endDate <= startDate) {
      return 'La date de départ doit être après la date d\'arrivée';
    }
    return '';
  }, []);

  const handleSearch = useCallback(() => {
    const error = validateDates(localParams.check_in, localParams.check_out);
    if (error) {
      setDateError(error);
      return;
    }
    
    if (!localParams.destination?.trim()) {
      setDateError('Veuillez saisir une destination');
      return;
    }
    
    setDateError('');
    const backendParams = {
      destination: localParams.destination?.trim(),
      check_in: localParams.check_in,
      check_out: localParams.check_out,
      adults: localParams.adults || 1,
      children: localParams.children || 0,
      page: 1,
      limit: 20
    };
    
    setSearchParams(localParams);
    onSearch(backendParams);
  }, [localParams, validateDates, setSearchParams, onSearch]);

  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  }, [handleSearch]);

  const travelerSummary = useMemo(() => {
    const adults = localParams.adults || 1;
    const children = localParams.children || 0;
    let text = `${adults} ${adults > 1 ? 'adultes' : 'adulte'}`;
    if (children > 0) {
      text += `, ${children} ${children > 1 ? 'enfants' : 'enfant'}`;
    }
    return text;
  }, [localParams.adults, localParams.children]);

  const dateConstraints = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() + 1);
    return { min: today, max: maxDate.toISOString().split('T')[0] };
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
        
        {/* Destination */}
        <div className="lg:col-span-3">
          <label className="block text-sm font-semibold text-gray-800 mb-2 flex items-center">
            <MapPin className="w-4 h-4 mr-2 text-blue-600" />
            Destination
          </label>
          <input
            type="text"
            value={localParams.destination || ''}
            onChange={(e) => setLocalParams(prev => ({ ...prev, destination: e.target.value }))}
            onKeyPress={handleKeyPress}
            placeholder="Où allez-vous ?"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Dates */}
        <div className="lg:col-span-4">
          <label className="block text-sm font-semibold text-gray-800 mb-2 flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-blue-600" />
            Dates du séjour
          </label>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              value={localParams.check_in || ''}
              onChange={(e) => setLocalParams(prev => ({ ...prev, check_in: e.target.value }))}
              min={dateConstraints.min}
              max={dateConstraints.max}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="date"
              value={localParams.check_out || ''}
              onChange={(e) => setLocalParams(prev => ({ ...prev, check_out: e.target.value }))}
              min={localParams.check_in || dateConstraints.min}
              max={dateConstraints.max}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {dateError && (
            <p className="text-red-500 text-xs mt-2">⚠️ {dateError}</p>
          )}
        </div>

        {/* Voyageurs */}
        <div className="lg:col-span-3 relative">
          <label className="block text-sm font-semibold text-gray-800 mb-2 flex items-center">
            <Users className="w-4 h-4 mr-2 text-blue-600" />
            Voyageurs
          </label>
          <button
            onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-left flex items-center justify-between"
          >
            <span>{travelerSummary}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showTravelerDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showTravelerDropdown && (
            <>
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg z-20 p-4">
                <div className="space-y-4">
                  {/* Adultes */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Adultes</p>
                      <p className="text-sm text-gray-500">13 ans et plus</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setLocalParams(prev => ({ ...prev, adults: Math.max(1, (prev.adults || 1) - 1) }))}
                        disabled={(localParams.adults || 1) <= 1}
                        className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-30 hover:bg-gray-50"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{localParams.adults || 1}</span>
                      <button
                        onClick={() => setLocalParams(prev => ({ ...prev, adults: Math.min(10, (prev.adults || 1) + 1) }))}
                        className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Enfants */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Enfants</p>
                      <p className="text-sm text-gray-500">0-12 ans</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setLocalParams(prev => ({ ...prev, children: Math.max(0, (prev.children || 0) - 1) }))}
                        disabled={(localParams.children || 0) <= 0}
                        className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-30 hover:bg-gray-50"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{localParams.children || 0}</span>
                      <button
                        onClick={() => setLocalParams(prev => ({ ...prev, children: Math.min(8, (prev.children || 0) + 1) }))}
                        className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-gray-50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="fixed inset-0 z-10" onClick={() => setShowTravelerDropdown(false)} />
            </>
          )}
        </div>

        {/* Bouton Recherche */}
        <div className="lg:col-span-2">
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className={`w-full py-3 px-6 rounded-xl font-semibold transition-all flex items-center justify-center ${
              isLoading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg'
            } text-white`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Recherche...
              </>
            ) : (
              <>
                <Search className="w-5 h-5 mr-2" />
                Rechercher
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(SearchBar);