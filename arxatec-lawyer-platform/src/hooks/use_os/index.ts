import { useEffect, useState } from "react";

type OS = "mac" | "windows" | "linux" | "unknown";

export function useOS(): OS {
  const [os, setOS] = useState<OS>("unknown");

  useEffect(() => {
    const ua = window.navigator.userAgent.toLowerCase();

    if (ua.includes("mac")) {
      setOS("mac");
    } else if (ua.includes("win")) {
      setOS("windows");
    } else if (ua.includes("linux")) {
      setOS("linux");
    } else {
      setOS("unknown");
    }
  }, []);

  return os;
}
