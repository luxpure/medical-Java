import { useState, useEffect } from 'react';

// Hook pour les données du dashboard (statique pour l'instant)
export const useDashboardData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Simuler un chargement API
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Simuler un délai réseau
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Données statiques
        const staticData = {
          kpis: {
            reservationsAujourdhui: 12,
            reservationsSemaine: 45,
            reservationsMois: 178,
            caMois: 287920,
            caEvolution: 15.2,
            commissionsMois: 34550,
            commissionsEvolution: 12.8,
            tauxAnnulation: 3.2,
            tauxEvolution: -0.5,
            creditDisponible: 3622,
            creditLimite: 20000,
            creditPourcentage: 18.11
          },
          
          caEvolution: [
            { mois: 'Juin', ca: 185000 },
            { mois: 'Juil', ca: 210000 },
            { mois: 'Août', ca: 245000 },
            { mois: 'Sept', ca: 220000 },
            { mois: 'Oct', ca: 250000 },
            { mois: 'Nov', ca: 287920 }
          ],
          
          topHotels: [
            { id: 1, nom: 'Atlas Palace', ville: 'Marrakech', reservations: 8, ca: 67200, note: 4.8 },
            { id: 2, nom: 'Riad Marrakech', ville: 'Marrakech', reservations: 6, ca: 42300, note: 4.6 },
            { id: 3, nom: 'Mazagan Resort', ville: 'El Jadida', reservations: 4, ca: 58400, note: 4.9 },
            { id: 4, nom: 'Hotel Casablanca', ville: 'Casablanca', reservations: 7, ca: 38750, note: 4.5 },
            { id: 5, nom: 'La Mamounia', ville: 'Marrakech', reservations: 2, ca: 45800, note: 5.0 }
          ],
          
          alertes: [
            { id: 1, type: 'warning', titre: 'Crédit faible', message: 'Rechargez pour continuer à réserver', priorite: 'haute' },
            { id: 2, type: 'info', titre: 'Paiement reçu', message: 'RES-20251115-0523 (4,200 MAD)', priorite: 'normale' },
            { id: 3, type: 'success', titre: 'Nouveau message', message: 'Riad Atlas - RES-20251114-0891', priorite: 'normale' },
            { id: 4, type: 'info', titre: 'Check-in demain', message: '5 réservations à rappeler', priorite: 'normale' }
          ],
          
          prochainesEcheances: [
            { id: 1, client: 'Sophie Blanc', hotel: 'Atlas Palace', checkIn: '2025-11-17', montant: 8500 },
            { id: 2, client: 'Marc Dubois', hotel: 'Riad Marrakech', checkIn: '2025-11-18', montant: 6200 },
            { id: 3, client: 'Julie Martin', hotel: 'Hotel Casablanca', checkIn: '2025-11-20', montant: 4800 },
            { id: 4, client: 'Paul Durand', hotel: 'Mazagan Resort', checkIn: '2025-11-21', montant: 12300 }
          ]
        };
        
        setData(staticData);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};

// Pour plus tard : version avec vraie API
export const useDashboardDataAPI = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const response = await fetch('/api/v1/agency/dashboard', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des données');
        }
        
        const result = await response.json();
        setData(result.data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error, refetch: fetchData };
};