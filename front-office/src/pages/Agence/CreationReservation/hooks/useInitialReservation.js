// useInitialReservation.js
import { useMemo } from "react";

export const useInitialReservation = (hotelId, roomId, bookingData = null) =>
  useMemo(() => {
    if (bookingData) {
      const client = bookingData.client || {};
      const stay = bookingData.stay || {};
      const room = bookingData.room || {};
      const pricing = bookingData.pricing || {};
      const services = bookingData.services || {};
      const metadata = bookingData.metadata || {};
      return {
        client: {
          id: client.id ?? "",
          prenom: client.prenom ?? "",
          nom: client.nom ?? "",
          email: client.email ?? "",
          telephone: client.telephone ?? "",
          nationalite:  client.nationalite ?? "",
          type_document: client.type_document ?? "CNI",
          numero_document: client.CNI ?? "",
          date_naissance: client.date_naissance ?? "",
          specialRequests: client.specialRequests ?? "",
        },
        stay: {
          hotelId,
          roomId: room.id ?? roomId,
          checkIn: stay.checkIn ?? "",
          checkOut: stay.checkOut ?? "",
          adults: stay.adults ?? bookingData.guests?.adults ?? 1,
          children: stay.children ?? bookingData.guests?.children ?? 0,
          infants: stay.infants ?? 0,
          roomType: room.type ?? stay.roomType ?? "standard",
        },
        services: {
          extras: services.extras ?? [],
          transfers: services.transfers ?? [],
          activities: services.activities ?? [],
          insurance: services.insurance ?? false,
        },
        pricing: {
          prix_nuite_ht:pricing.baseHT,
          prix_nuite_ttc:pricing.totalTTC,
          roomPrice: pricing.roomPrice ?? room.pricePerNight ?? 0,
          extrasTotal: pricing.extrasTotal ?? 0,
          discount: pricing.discount ?? 0,
          total: pricing.total ?? pricing.totalTTC ?? 0,
        },
        metadata: {
          //agencyId: metadata.agencyId ?? "agency_123",
          //agentId: metadata.agentId ?? "agent_456",
          source: metadata.source ?? "agence",
          createdAt: metadata.createdAt ?? new Date().toISOString(),
          status: metadata.status ?? (metadata.draft ? "draft" : "pending"),
        },
      };
    }

    // ---------------- NO BOOKING DATA → DEFAULT ----------------
    return {
      client: {
        id: "",
        nom: "",
        prenom: "",
        email: "",
        telephone: "",
        nationalite: "",
        type_document: "CNI",
        numero_document: "",
        date_naissance: "",
        specialRequests: "",
      },
      stay: {
        hotelId,
        roomId,
        checkIn: "",
        checkOut: "",
        adults: 1,
        children: 0,
        infants: 0,
        roomType: "standard",
        boardType: "bed_and_breakfast",
      },
      services: {
        extras: [],
        transfers: [],
        activities: [],
        insurance: false,
      },
      pricing: {
        roomPrice: 0,
        extrasTotal: 0,
        discount: 0,
        taxes: 10,
        commission: 15,
        total: 0,
      },
      metadata: {
        //agencyId: "agency_123",
        //agentId: "agent_456",
        source: "agence",
        createdAt: new Date().toISOString(),
        status: "draft",
      },
    };
  }, [hotelId, roomId, bookingData]);
