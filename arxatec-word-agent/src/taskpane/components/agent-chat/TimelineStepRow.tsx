import * as React from "react";
import { Text, tokens, makeStyles } from "@fluentui/react-components";
import {
  CheckmarkCircle24Regular,
  ArrowSync24Regular,
  Warning24Regular,
  Circle24Regular,
} from "@fluentui/react-icons";

import type { AgentTimelineStep } from "../../../types/legalPatch";

const useStyles = makeStyles({
  row: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalXS} 0`,
    fontSize: tokens.fontSizeBase200,
  },
  label: {
    flex: 1,
  },
});

function StepIcon({ status }: { status: AgentTimelineStep["status"] }) {
  if (status === "done") return <CheckmarkCircle24Regular primaryFill={tokens.colorPaletteGreenForeground1} />;
  if (status === "running") return <ArrowSync24Regular />;
  if (status === "waiting") return <Warning24Regular primaryFill={tokens.colorPaletteYellowForeground1} />;
  if (status === "error") return <Warning24Regular primaryFill={tokens.colorPaletteRedForeground1} />;
  return <Circle24Regular />;
}

export const TimelineStepRow: React.FC<{ step: AgentTimelineStep }> = ({ step }) => {
  const styles = useStyles();
  const prefix =
    step.status === "done" ? "✓" : step.status === "running" ? "~" : step.status === "waiting" ? "!" : "·";

  return (
    <div className={styles.row}>
      <StepIcon status={step.status} />
      <Text className={styles.label}>
        [{prefix}] {step.label}
      </Text>
    </div>
  );
};
