import type { AuthMode } from "../config/navigation.config";

interface AuthenticationService {
  preview(mode: AuthMode): { status: "unavailable"; message: string };
}
export const authentication: AuthenticationService = {
  preview(mode) {
    return {
      status: "unavailable",
      message:
        mode === "forgot-password"
          ? "No reset email was sent."
          : "Authentication is unavailable in this preview.",
    };
  },
};
