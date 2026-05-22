import * as React from "react";
import { Text, tokens, makeStyles, shorthands } from "@fluentui/react-components";

import type { ExecutionSummary } from "../../../types/legalPatch";

const useStyles = makeStyles({
  box: {
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground2,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    marginTop: tokens.spacingVerticalS,
  },
  section: {
    marginTop: tokens.spacingVerticalS,
  },
});

export const ExecutionSummaryCard: React.FC<{ summary: ExecutionSummary }> = ({ summary }) => {
  const styles = useStyles();

  return (
    <div className={styles.box}>
      <Text weight="semibold">Resumen de ejecución</Text>

      {summary.changes?.length ? (
        <div className={styles.section}>
          <Text weight="semibold" size={200}>
            Cambios propuestos
          </Text>
          {summary.changes.map((c) => (
            <Text key={c} block size={200}>
              · {c}
            </Text>
          ))}
        </div>
      ) : null}

      {summary.sources?.length ? (
        <div className={styles.section}>
          <Text weight="semibold" size={200}>
            Fuentes utilizadas
          </Text>
          {summary.sources.map((s) => (
            <Text key={s} block size={200}>
              · {s}
            </Text>
          ))}
        </div>
      ) : null}

      {summary.pendingActions?.length ? (
        <div className={styles.section}>
          <Text weight="semibold" size={200}>
            Acciones pendientes
          </Text>
          {summary.pendingActions.map((a) => (
            <Text key={a} block size={200}>
              · {a}
            </Text>
          ))}
        </div>
      ) : null}
    </div>
  );
};
