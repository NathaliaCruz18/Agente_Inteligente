import {
  PROCESSING_STAGE,
  type StageRecord,
} from "@/hooks/use_file_processing/types";
import { Separator } from "arxatec-ui";
import { STAGE_LABELS } from "../../constants";
import { StageStatusIcon } from "../stage_status_icon";

interface Props {
  stages: StageRecord[];
  error?: string | null;
  description?: string;
}

export const ProcessingDetails = ({ stages, error, description }: Props) => {
  const visibleStages = stages.filter(
    (stage) => stage.stage !== PROCESSING_STAGE.QUEUED,
  );

  return (
    <div>
      <Separator />

      {visibleStages.length > 0 && (
        <div>
          <div className="flex flex-col divide-y divide-border/60">
            {visibleStages.map((stageRecord) => (
              <div key={stageRecord.stage} className="px-2 py-1.5">
                <div className="flex items-start gap-2">
                  <div className="flex items-center justify-center size-5 bg-muted rounded-sm">
                    <StageStatusIcon
                      status={stageRecord.status}
                      className="size-3 text-foreground"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="text-xs font-medium text-foreground">
                        {STAGE_LABELS[stageRecord.stage]}
                      </div>
                    </div>
                    <div>
                      {stageRecord.warning && (
                        <div className="text-xs text-muted-foreground">
                          {stageRecord.warning}
                        </div>
                      )}

                      {stageRecord.message && (
                        <div className="text-xs text-muted-foreground">
                          {stageRecord.message}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="">
          <Separator />
          <div className="p-2">
            <div className="text-xs font-medium text-foreground">
              Detalle del problema
            </div>
            <div className="text-xs text-muted-foreground">{error}</div>
          </div>
        </div>
      )}

      {!visibleStages.length && description && (
        <div className="rounded-lg border border-border/60 bg-background/70 px-3 py-2 text-xs text-muted-foreground">
          {description}
        </div>
      )}
    </div>
  );
};
