import { PLAN_CAPACITY_REASON, type PlanCapacityReason } from "@/constants";

export const REASON_COPY: Record<
  PlanCapacityReason,
  { subtitle: string; featureLabel: string }
> = {
  [PLAN_CAPACITY_REASON.CASES]: {
    subtitle: "Has alcanzado el límite de expedientes de tu plan actual.",
    featureLabel: "expedientes ilimitados",
  },
  [PLAN_CAPACITY_REASON.USERS]: {
    subtitle: "Has alcanzado el límite de usuarios de tu plan actual.",
    featureLabel: "usuarios ilimitados",
  },
  [PLAN_CAPACITY_REASON.STORAGE]: {
    subtitle: "Has alcanzado el límite de almacenamiento de tu plan actual.",
    featureLabel: "almacenamiento ilimitado",
  },
};

export const DEFAULT_COPY = {
  subtitle: "Has alcanzado un límite de tu plan actual.",
  featureLabel: "funcionalidades ilimitadas",
};

export const PLAN_HIGHLIGHTS = [
  "Expedientes ilimitados",
  "Usuarios ilimitados",
  "Almacenamiento ilimitado",
  "Flujos de trabajo automatizados",
  "200+ integraciones",
  "Análisis avanzado",
  "Permisos avanzados",
  "Soporte prioritario",
];
