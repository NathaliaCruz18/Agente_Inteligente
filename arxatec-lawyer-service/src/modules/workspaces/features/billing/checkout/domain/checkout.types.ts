export interface BuyPlanCheckout {
  session_id: string;
  checkout_url: string;
  payment_provider: 'stripe' | 'mercadopago';
}

export interface PlanPriceForCheckout {
  id: string;
  plan_id: string;
  provider_price_id: string | null;
  amount: string;
  currency: string;
  plan: {
    id: string;
    name: string;
    active: boolean;
  };
}

export interface WorkspaceStripeCustomer {
  provider_customer_id: string | null;
}
