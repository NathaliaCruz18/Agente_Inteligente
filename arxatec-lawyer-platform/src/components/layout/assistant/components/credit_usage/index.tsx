import { InfoTooltip, Progress } from "arxatec-ui";
import { Minus } from "lucide-react";

export const CreditUsage = () => {
  return (
    <div className=" px-2 pb-2 h-fit w-full rounded-md overflow-hidden">
      <div className="rounded-md bg-input/30 p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm text-foreground flex items-center gap-1">
            Créditos disponibles
          </h2>
          <InfoTooltip info="En desarrollo. Próximamente disponible." />
        </div>
        <Progress value={0} className="w-full h-[6px]" />
        <p className="text-sm flex items-center gap-1 text-muted-foreground mt-2">
          0
          <Minus className="size-2" />
          1000
        </p>
      </div>
    </div>
  );
};
