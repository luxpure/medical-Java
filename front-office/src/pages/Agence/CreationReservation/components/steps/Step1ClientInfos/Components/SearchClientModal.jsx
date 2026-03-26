import React, { useState, useCallback, useEffect, memo, useRef } from "react";
import { useClientSearch } from "../hooks/useClientSearch";
import {Search,Clock,X,Mail,Phone,Globe,Calendar,Loader2} from "lucide-react";

/* ===========================================================
   CLIENT CARD
=========================================================== */
const ClientCard = memo(({ client, onSelect, highlight }) => {
  const highlightMatch = (text) => {
    if (!highlight) return text;
    const regex = new RegExp(`(${highlight})`, "gi");
    return text?.replace(regex, (m) => `<mark>${m}</mark>`);
  };

  return (
    <div
      className="flex items-center gap-4 p-4 bg-white rounded-xl border hover:border-blue-300 hover:shadow cursor-pointer transition"
      onClick={() => onSelect(client)}
    >
      {/* Avatar */}
      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-semibold">
        {client.prenom?.[0] || "?"}
      </div>

      {/* Infos */}
      <div className="flex-1 min-w-0">
        <h4
          className="font-semibold text-gray-800"
          dangerouslySetInnerHTML={{
            __html: `${highlightMatch(client.prenom)} ${highlightMatch(client.nom)}`
          }}
        />

        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mt-1">
          {client.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-4 h-4" />
              {client.email}
            </span>
          )}
          {client.telephone && (
            <span className="flex items-center gap-1">
              <Phone className="w-4 h-4" />
              {client.telephone}
            </span>
          )}
          {client.nationalite && (
            <span className="flex items-center gap-1">
              <Globe className="w-4 h-4" />
              {client.nationalite}
            </span>
          )}
        </div>

        {client.derniere_reservation && (
          <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
            <Calendar className="w-3 h-3" />
            Dernier séjour :{" "}
            {new Date(client.derniere_reservation).toLocaleDateString("fr-FR")}
          </div>
        )}
      </div>

      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
        Sélectionner
      </button>
    </div>
  );
});

/* ===========================================================
   MODAL PRINCIPAL
=========================================================== */
export const SearchClientModal = memo(
  ({ onClose, onSelectClient, defaultSearchTerm = "" }) => {
    const [searchTerm, setSearchTerm] = useState(defaultSearchTerm);
    const [activeTab, setActiveTab] = useState(defaultSearchTerm ? "search" : "recent");

    const searchInputRef = useRef(null);

    const {
      searchResults,
      isSearching,
      recentSearches,
      searchClient,
      selectClient,
      error,
      clearError
    } = useClientSearch();
    /* Focus input au montage */
    useEffect(() => {
      if (activeTab === "search") {
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }
    }, [activeTab]);

    /* Lancer la recherche */
    useEffect(() => {
      if (activeTab === "search" && searchTerm.length >= 2) {
        searchClient(searchTerm);
      }
    }, [searchTerm, activeTab, searchClient]);

    const handleSelect = useCallback(
      (client) => {
        const selected = selectClient(client);
        onSelectClient?.(selected);
        onClose();
      },
      [selectClient, onSelectClient, onClose]
    );

    return (
      <div
        className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-2xl w-full max-w-3xl shadow-xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b bg-gray-50">
            <h2 className="text-xl font-bold">Recherche de Client</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b">
            {[
              { id: "search", icon: Search, label: "Recherche" },
              { id: "recent", icon: Clock, label: "Récents" }
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                className={`flex-1 py-3 flex items-center justify-center gap-2 ${
                  activeTab === id
                    ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
                onClick={() => setActiveTab(id)}
              >
                <Icon className="w-5 h-5" />
                {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-6 max-h-[65vh] overflow-y-auto">
            {error && (
              <div className="p-3 mb-4 text-red-700 bg-red-100 border border-red-200 rounded">
                {error}
                <button onClick={clearError} className="float-right">
                  <X className="w-4 h-4 text-red-700" />
                </button>
              </div>
            )}

            {/* Recherche */}
            {activeTab === "search" && (
              <>
                {/* Search input */}
                <div className="relative mb-6">
                  <input
                    ref={searchInputRef}
                    className="w-full px-12 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-blue-500"
                    placeholder="Nom / Email / Téléphone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  {isSearching && (
                    <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-blue-600" />
                  )}
                </div>

                {/* Aucun terme */}
                {searchTerm.length < 2 && (
                  <div className="text-center text-gray-500 py-10">
                    Saisissez au moins 2 caractères
                  </div>
                )}

                {/* Résultats */}
                {searchTerm.length >= 2 && !isSearching && (
                  <div className="space-y-3">
                    {searchResults.length === 0 ? (
                      <div className="text-center text-gray-500 py-10">
                        Aucun client trouvé
                      </div>
                    ) : (
                      searchResults.map((client) => (
                        <ClientCard
                          key={client.id}
                          client={client}
                          highlight={searchTerm}
                          onSelect={handleSelect}
                        />
                      ))
                    )}
                  </div>
                )}
              </>
            )}

            {/* Clients récents */}
            {activeTab === "recent" && (
              <>
                {recentSearches.length === 0 ? (
                  <div className="text-center text-gray-500 py-16">
                    Aucun client récent
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentSearches.map((client) => (
                      <ClientCard
                        key={client.id}
                        client={client}
                        onSelect={handleSelect}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }
);
