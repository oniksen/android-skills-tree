import { registerSessionReset } from "@/shared/lib/session-reset";
import { clearUserStateCache } from "@/adapters/firestore-client/state";

registerSessionReset(() => {
  clearUserStateCache();
});
