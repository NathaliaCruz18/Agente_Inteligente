import { useEffect } from "react";

export const useSidebarOverflowFix = () => {
  useEffect(() => {
    const sidebarInset = document.getElementById("sidebar-inset");
    if (sidebarInset) sidebarInset.style.overflowX = "hidden";
    return () => {
      if (sidebarInset) sidebarInset.removeAttribute("style");
    };
  }, []);
};
