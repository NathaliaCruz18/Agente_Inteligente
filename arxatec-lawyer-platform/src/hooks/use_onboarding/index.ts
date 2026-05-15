import { useAuth } from "../use_auth";
import { LOCAL_STORAGE_KEYS } from "@/constants";

export function useOnboardingStatus() {
  const { user } = useAuth();

  const isOnboardingCompleted =
    localStorage.getItem(LOCAL_STORAGE_KEYS.ONBOARDING_COMPLETED) === "true";

  const demoCompleted =
    localStorage.getItem(LOCAL_STORAGE_KEYS.DEMO_COMPLETED) === "true";

  // Only show demo when has_seen_demo is explicitly false (new user)
  const needsDemo = user !== null && user?.has_seen_demo === false;

  // Show lawyer onboarding on subsequent logins (after demo session is over, i.e. after logout)
  const needsOnboarding =
    user?.has_seen_demo === true &&
    !demoCompleted &&
    !isOnboardingCompleted &&
    !user?.onboarding_completed;

  return { needsDemo, needsOnboarding, isOnboardingCompleted };
}
