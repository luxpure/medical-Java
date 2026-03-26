import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { facturesApi } from "../../../../api/hotel/factures.api";
import { paiementsApi } from "../../../../api/hotel/paiements.api";
import { useModal } from '../../../../hooks/useModal';

export const useFactureManagement = (page, searchTerm, statusFilter) => {
    const queryClient = useQueryClient();
    
    // ==================== ÉTATS LOCAUX ====================
    const [isDownloading, setIsDownloading] = useState(false);
    const paymentModal = useModal();
    const [selectedFacture, setSelectedFacture] = useState(null);

    // ==================== REQUÊTES (Queries) ====================
    
    // Liste des factures
    const { 
        data: facturesData = {}, 
        isLoading: isLoadingFactures, 
        isError 
    } = useQuery({
        queryKey: ["factures", page, searchTerm, statusFilter],
        queryFn: () => facturesApi.getFactures({
            page,
            per_page: 5,
            search: searchTerm,
            statut: statusFilter !== "all" ? statusFilter : "",
        }),
        keepPreviousData: true,
    });

    // Résumé / Statistiques
    const { 
        data: summaryData = {}, 
        isLoading: isLoadingSummary 
    } = useQuery({
        queryKey: ["facturesSummary"],
        queryFn: () => facturesApi.getFacturesSummary(),
    });

    // ==================== MUTATIONS ====================

    // Mutation pour le paiement
    const paiementMutation = useMutation({
        mutationFn: ({ factureId, data }) => {
            if (data.montant <= 0) throw new Error("Montant invalide");
            return paiementsApi.addPaiement(factureId, data);
        },
        onSuccess: () => {
            toast.success("Paiement enregistré avec succès !");
            queryClient.invalidateQueries(["factures"]);
            queryClient.invalidateQueries(["facturesSummary"]);
            paymentModal.close();
            setSelectedFacture(null);
        },
        onError: () => {
            toast.error("Erreur lors de l'enregistrement du paiement");
        },
    });

    // ==================== ACTIONS (Handlers) ====================

    // Gestion du téléchargement
    const handleDownload = useCallback(async (facture) => {
    setIsDownloading(true);
    try {
        // ✅ Facture de service direct (type_facture = 'service')
        if (facture.type_facture === 'service' && facture.detail_tarification?.reservation_service_id) {
        await facturesApi.downloadFactureService(
            facture.detail_tarification.reservation_service_id
        );
        toast.success(`Facture service téléchargée !`);
        return;
        }

        // ✅ Facture chambre normale
        if (!facture.reservation_id) {
        toast.error("Réservation non trouvée");
        return;
        }

        await facturesApi.downloadFactureByReservation(
        facture.reservation_id,
        facture.nature
        );
        toast.success(`Facture ${facture.numero_facture} téléchargée !`);

    } catch (error) {
        console.error(error);
        toast.error("Erreur lors du téléchargement");
    } finally {
        setIsDownloading(false);
    }
    }, []);

    // Gestion de l'ouverture du paiement
    const handlePay = useCallback((facture) => {
        setSelectedFacture(facture);
        paymentModal.open(facture);
    }, [paymentModal]);

    // ==================== RETOUR (Returns) ====================
    return {
        // Données
        factures: facturesData.data || [],
        pagination: facturesData.pagination || { last_page: 1 },
        summaryData,
        selectedFacture,
        
        // États de chargement
        isLoading: isLoadingFactures,
        isLoadingSummary,
        isError,
        isDownloading,
        isSavingPaiement: paiementMutation.isLoading,
        
        // Modales
        paymentModal,
        
        // Actions
        handleDownload,
        handlePay,
        handleConfirmPayment: (paymentData) => paiementMutation.mutate(paymentData),
        setSelectedFacture
    };
};

export default useFactureManagement;