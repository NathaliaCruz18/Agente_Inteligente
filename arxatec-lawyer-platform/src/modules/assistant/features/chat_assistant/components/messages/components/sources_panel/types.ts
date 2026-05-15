export interface SourceDocumentItem {
  id: string;
  kindLabel: string;
  title: string;
}

export type SourceCategoryVariant = "jurisprudencia" | "legislacion";

export interface SourceCategory {
  id: string;
  title: string;
  variant: SourceCategoryVariant;
  count: number;
  items: SourceDocumentItem[];
}
