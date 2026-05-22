export interface MetricCounter {
  inc(labels?: Record<string, string>, value?: number): void;
}

export interface MetricHistogram {
  observe(labels: Record<string, string>, valueMs: number): void;
}

export class InMemoryMetrics {
  private readonly counters = new Map<string, number>();
  private readonly histograms: Array<{ name: string; labels: Record<string, string>; ms: number }> = [];

  counter(name: string): MetricCounter {
    return {
      inc: (labels, value = 1) => {
        const key = `${name}:${JSON.stringify(labels ?? {})}`;
        this.counters.set(key, (this.counters.get(key) ?? 0) + value);
      },
    };
  }

  histogram(name: string): MetricHistogram {
    return {
      observe: (labels, valueMs) => {
        this.histograms.push({ name, labels, ms: valueMs });
      },
    };
  }

  snapshot(): { counters: Record<string, number>; histogramSamples: number } {
    const counters: Record<string, number> = {};
    for (const [k, v] of this.counters) counters[k] = v;
    return { counters, histogramSamples: this.histograms.length };
  }
}
