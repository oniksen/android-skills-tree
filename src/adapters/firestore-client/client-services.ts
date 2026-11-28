import { createFirebaseAuthStateProvider } from "@/adapters/auth/firebase-auth-state";
import { createStateRepository } from "./state-repository";
import { createStateCommands } from "./state-commands";
import type { Services } from "@/ports/services";

export function createClientServices(): Services {
  return {
    auth: createFirebaseAuthStateProvider(),
    state: createStateRepository(),
    commands: createStateCommands(),
  };
}
