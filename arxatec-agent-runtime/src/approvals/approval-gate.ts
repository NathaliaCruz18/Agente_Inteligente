export interface ApprovalRequest {
  runId: string;
  workspaceId: string;
  summary: string;
  patchPlanJson?: string;
}

export type ApprovalDecision = 'approved' | 'rejected' | 'partial';

export class ApprovalGate {
  private readonly pending = new Map<string, ApprovalRequest>();

  request(req: ApprovalRequest): void {
    this.pending.set(req.runId, req);
  }

  resolve(runId: string, _decision: ApprovalDecision): ApprovalRequest | undefined {
    const req = this.pending.get(runId);
    if (req) this.pending.delete(runId);
    return req;
  }

  isPending(runId: string): boolean {
    return this.pending.has(runId);
  }
}
