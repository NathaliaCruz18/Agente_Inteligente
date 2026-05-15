export interface MercadoPagoWebhookBody {
    id?: number;
    live_mode?: boolean;
    type?: string;
    date_created?: string;
    application_id?: number;
    user_id?: number | string;
    version?: number;
    api_version?: string;
    action?: string;
    data?: {
        id?: string;
    };
    topic?: string;
    resource?: string;
}

export type MercadoPagoWebhookEventKind = 'payment' | 'merchant_order' | 'unknown';

export interface HandleEventNormalized {
    event_kind: MercadoPagoWebhookEventKind;
    payment_id: string | null;
    raw: MercadoPagoWebhookBody;
}

export interface MPExternalReference {
    workspace_id?: string;
    user_id?: string;
    plan_price_id?: string;
    plan_id?: string;
}

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';
export type InvoiceStatus = 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded' | 'canceled';

export interface PlanPriceSummary {
    id: string;
    plan_id: string;
    amount: string;
    currency: string;
}

export interface WorkspaceSubscriptionSummary {
    id: string;
    user_id: string;
}

export interface UpsertWorkspaceSubscriptionInput {
    workspace_id: string;
    user_id: string;
    plan_id: string;
    plan_price_id: string | null;
    provider_customer_id: string | null;
    provider_subscription_id: string | null;
    status: SubscriptionStatus;
    current_period_start: Date | null;
    current_period_end: Date | null;
    trial_end: Date | null;
}

export interface UpsertInvoiceInput {
    subscription_id: string;
    user_id: string;
    provider_invoice_id: string;
    status: InvoiceStatus;
    currency: string;
    amount: string;
    tax: string | null;
    period_start: Date | null;
    period_end: Date | null;
    due_date: Date | null;
    paid_at: Date | null;
    hosted_invoice_url: string | null;
    invoice_pdf: string | null;
}

export interface CreatePaymentInput {
    subscription_id: string;
    invoice_id: string;
    provider_payment_id: string;
    status: PaymentStatus;
    currency: string;
    amount: string;
    paid_at: Date | null;
}