import type { DomainEvent, DomainEventType } from './domain-events';

export type EventHandler = (event: DomainEvent) => void | Promise<void>;

export class EventBus {
  private readonly handlers = new Map<DomainEventType | '*', Set<EventHandler>>();

  on(type: DomainEventType | '*', handler: EventHandler): () => void {
    const set = this.handlers.get(type) ?? new Set();
    set.add(handler);
    this.handlers.set(type, set);
    return () => set.delete(handler);
  }

  async publish(event: DomainEvent): Promise<void> {
    const specific = this.handlers.get(event.type);
    const wildcard = this.handlers.get('*');
    const all = [...(specific ?? []), ...(wildcard ?? [])];
    await Promise.all(all.map((h) => Promise.resolve(h(event))));
  }
}
