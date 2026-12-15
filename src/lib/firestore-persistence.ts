import { clearIndexedDbPersistence, terminate } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface FirestorePersistenceClient {
  terminate: () => Promise<void>;
  clear: () => Promise<void>;
}

/**
 * Terminates the Firestore client and wipes its IndexedDB cache so the next
 * account on a shared device cannot read the previous user's cached documents
 * (local cache reads are not re-checked against security rules).
 *
 * The terminated client cannot be reused: callers must do a full page reload
 * afterwards. Clearing can fail when another tab still holds the database;
 * that is reported as `false` instead of breaking sign-out.
 */
export async function clearFirestorePersistence(
  client: FirestorePersistenceClient = {
    terminate: () => terminate(db),
    clear: () => clearIndexedDbPersistence(db),
  },
): Promise<boolean> {
  try {
    await client.terminate();
    await client.clear();
    return true;
  } catch (error) {
    console.warn("Could not clear Firestore persistence:", error);
    return false;
  }
}
