import type { AuthStateProvider } from "./auth-state-provider";
import type { StateRepository } from "./state-repository";
import type { StateCommands } from "./state-commands";

export interface Services {
  auth: AuthStateProvider;
  state: StateRepository;
  commands: StateCommands;
}
