export interface CitationNode {
  id: string;
  title: string;
  source?: string;
}

export class CitationGraph {
  private readonly nodes = new Map<string, CitationNode>();

  add(node: CitationNode): void {
    this.nodes.set(node.id, node);
  }

  link(_fromId: string, _toId: string): void {
    /* extensible: aristas entre referencias legales */
  }

  toJson(): string {
    return JSON.stringify({ nodes: Array.from(this.nodes.values()) });
  }
}
