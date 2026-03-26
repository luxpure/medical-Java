// useReservationForm.js
import { useEffect, useReducer, useMemo, useState } from "react";
import { calculateNights } from "../../../../utils/helpers/reservationHelpers";

import { useInitialReservation } from "./useInitialReservation";
import { useDraftReservation } from "./useDraftReservation";
import { reservationReducer, ACTIONS } from "./useReservationReducer";

export const useReservationForm = (hotelId, roomId, bookingData = null) => {
  const initialReservation = useInitialReservation(hotelId, roomId, bookingData);
  const [reservation, dispatch] = useReducer(
    reservationReducer,
    initialReservation
  );

  const [error, setError] = useState(null);

  // draft handlers
  const { saveDraft, loadDraft, resetDraft } =
    useDraftReservation(reservation, (data) =>
      dispatch({ type: ACTIONS.SET_ALL, payload: data })
    );

  // Auto load draft if no bookingData
  useEffect(() => {
    if (!bookingData) {
      const draft = localStorage.getItem("reservation_draft");
      if (draft) loadDraft();
    }
  }, []);

  // Auto save every 2s
  useEffect(() => {
    const timer = setTimeout(() => {
      if (reservation.metadata.status === "draft") {
        saveDraft();
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [reservation, saveDraft]);

  const updateReservation = (payload) =>
    dispatch({ type: ACTIONS.UPDATE, payload });

  const resetReservation = () => {
    resetDraft();
    dispatch({ type: ACTIONS.RESET, payload: initialReservation });
  };

  return {
    reservation,
    updateReservation,
    resetReservation,
    saveDraft,
    loadDraft,
    error,
    clearError: () => setError(null),

    isDraft: reservation.metadata.status === "draft",
    nightsCount: calculateNights(reservation.stay.checkIn, reservation.stay.checkOut),
  };
};
