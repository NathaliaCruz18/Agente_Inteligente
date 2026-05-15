import type React from "react";

export interface NavigationSubItem {
  title: string;
  url: string;
}

export interface NavigationItemData {
  title: string;
  url?: string;
  icon: React.ElementType;
  soon?: boolean;
  beta?: boolean;
  children?: NavigationSubItem[];
}
