// useDraftReservation.js
import { useCallback } from "react";

const sanitizeReservation = (reservation) => {
  const clean = JSON.parse(JSON.stringify(reservation));
  delete clean.metadata.createdAt;
  return clean;
};
export const useDraftReservation = (reservation, setReservation) => {
  
  const saveDraft = useCallback(() => {
    try {
      const sanitized = sanitizeReservation(reservation);
      localStorage.setItem("reservation_draft", JSON.stringify(sanitized));
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }, [reservation]);

  const loadDraft = useCallback(() => {
    try {
      const draft = localStorage.getItem("reservation_draft");
      if (!draft) return { success: false, error: "No draft" };
      const parsed = JSON.parse(draft);
      setReservation(parsed);
      return { success: true, data: parsed };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }, [setReservation]);

  const resetDraft = useCallback(() => {
    try {
      localStorage.removeItem("reservation_draft");
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }, []);

  return { saveDraft, loadDraft, resetDraft };
};
