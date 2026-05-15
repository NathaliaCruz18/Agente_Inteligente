import { axiosInstance } from "@/interceptors";
import type { Plan, BuyPlanCheckout } from "../types";
import type { Response } from "@/types";

interface ApiPrice {
  id: string;
  plan_id: string;
  interval: "month" | "year";
  amount: string | number;
  currency: string;
  provider_price_id: string | null;
}

interface ApiPlan {
  id: string;
  code: string;
  name: string;
  description: string | null;
  provider_product_id: string | null;
  prices: ApiPrice[];
}

export function mapApiPlanToPlan(apiPlan: ApiPlan): Plan {
  const monthlyPrice = apiPlan.prices.find((p) => p.interval === "month");
  const yearlyPrice = apiPlan.prices.find((p) => p.interval === "year");

  const priceMonthly = monthlyPrice ? Number(monthlyPrice.amount) : 0;
  const priceYearlyTotal = yearlyPrice
    ? Number(yearlyPrice.amount)
    : priceMonthly * 12;
  const priceYearlyMonthly = yearlyPrice
    ? Math.round((priceYearlyTotal / 12) * 100) / 100
    : priceMonthly;

  let yearlyDiscountPercentage = 0;
  if (priceMonthly > 0 && priceYearlyMonthly < priceMonthly) {
    yearlyDiscountPercentage = Math.round(
      ((priceMonthly - priceYearlyMonthly) / priceMonthly) * 100
    );
  }

  return {
    id: apiPlan.code ?? apiPlan.id,
    planId: apiPlan.id,
    providerProductId: apiPlan.provider_product_id || undefined,
    name: apiPlan.name,
    description: apiPlan.description || "Sin descripción",
    priceMonthly,
    priceYearly: priceYearlyMonthly,
    priceMonthlyId: monthlyPrice?.id,
    priceYearlyId: yearlyPrice?.id,
    providerPriceMonthlyId: monthlyPrice?.provider_price_id || undefined,
    providerPriceYearlyId: yearlyPrice?.provider_price_id || undefined,
    yearlyDiscountPercentage:
      yearlyDiscountPercentage > 0 ? yearlyDiscountPercentage : undefined,
    buttonText: "Empezar ahora",
  };
}

export async function getPlansService(): Promise<Plan[]> {
  const { data } = await axiosInstance.get<{ data: ApiPlan[] }>(
    "/plans/manage"
  );

  return data.data.map(mapApiPlanToPlan);
}

export async function checkoutService(
  workspaceId: string,
  priceId: string
): Promise<BuyPlanCheckout> {
  const { data } = await axiosInstance.post<Response<BuyPlanCheckout>>(
    `/workspaces/${workspaceId}/billing/checkout`,
    {
      plan_price_id: priceId,
      payment_provider: "mercadopago",
    }
  );

  if (!data.data) throw new Error(data.message);

  return data.data;
}
