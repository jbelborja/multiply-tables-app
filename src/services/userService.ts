import {
  get,
  limitToLast,
  orderByChild,
  push,
  query,
  ref,
  serverTimestamp,
  set,
} from 'firebase/database';
import { rtdb } from '../config/firebase';
import { PracticaResult } from '../context/SessionContext';

export const userService = {
  /**
   * Saves a practica result to the signed-in user's Firebase Realtime Database history.
   */
  async savePracticaResult(userId: string, result: Omit<PracticaResult, 'id' | 'date'>) {
    try {
      const resultsRef = ref(rtdb, `users/${userId}/results`);
      const newResultRef = push(resultsRef);
      const payload: Record<string, unknown> = {
        score: result.score,
        total: result.total,
        mode: result.mode,
        tables: result.tables,
        date: serverTimestamp(),
      };

      if (result.mistakes && result.mistakes.length > 0) {
        payload.mistakes = result.mistakes.slice(0, 10);
      }
      if (result.reviewedOperations && result.reviewedOperations.length > 0) {
        payload.reviewedOperations = result.reviewedOperations.slice(0, 10);
      }
      if (result.practiceType) {
        payload.practiceType = result.practiceType;
      }

      await set(newResultRef, payload);
    } catch (error) {
      console.error('Error saving practica result to Realtime Database:', error);
      throw error;
    }
  },

  /**
   * Fetches the latest practica history for a user from Firebase Realtime Database.
   */
  async getPracticaHistory(userId: string): Promise<PracticaResult[]> {
    try {
      const resultsQuery = query(
        ref(rtdb, `users/${userId}/results`),
        orderByChild('date'),
        limitToLast(50),
      );
      const snapshot = await get(resultsQuery);

      if (!snapshot.exists()) {
        return [];
      }

      const results: PracticaResult[] = [];
      snapshot.forEach((childSnapshot) => {
        const data = childSnapshot.val();
        results.push({
          id: childSnapshot.key || String(results.length),
          score: data.score,
          total: data.total,
          mode: data.mode,
          tables: Array.isArray(data.tables) ? data.tables : [],
          mistakes: Array.isArray(data.mistakes) ? data.mistakes : [],
          reviewedOperations: Array.isArray(data.reviewedOperations) ? data.reviewedOperations : [],
          practiceType: data.practiceType || 'standard',
          date: typeof data.date === 'number' ? new Date(data.date) : new Date(data.date),
        });
      });

      // orderByChild('date') + limitToLast(50) returns ascending order; reverse for newest first.
      return results.reverse();
    } catch (error) {
      console.error('Error fetching practica history from Realtime Database:', error);
      throw error;
    }
  },
};
