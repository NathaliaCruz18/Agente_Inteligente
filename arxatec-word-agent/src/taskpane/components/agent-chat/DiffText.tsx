import * as React from "react";
import { makeStyles, tokens } from "@fluentui/react-components";

const useStyles = makeStyles({
  wrap: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    lineHeight: 1.45,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  del: {
    color: tokens.colorPaletteRedForeground1,
    textDecoration: "line-through",
    backgroundColor: "rgba(209, 52, 56, 0.08)",
  },
  ins: {
    color: tokens.colorPaletteGreenForeground1,
    backgroundColor: "rgba(16, 124, 16, 0.1)",
  },
  mod: {
    backgroundColor: "rgba(255, 185, 0, 0.15)",
  },
});

/** Diff simple original → propuesto (estilo Copilot/Cursor). */
export const DiffText: React.FC<{
  originalText?: string;
  proposedText?: string;
  kind: "insert" | "delete" | "replace" | "modify";
}> = ({ originalText, proposedText, kind }) => {
  const styles = useStyles();

  if (kind === "delete") {
    return (
      <div className={styles.wrap}>
        <span className={styles.del}>{originalText ?? ""}</span>
      </div>
    );
  }

  if (kind === "insert") {
    return (
      <div className={styles.wrap}>
        <span className={styles.ins}>{proposedText ?? ""}</span>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      {originalText ? <span className={styles.del}>{originalText}</span> : null}
      {originalText && proposedText ? " " : null}
      {proposedText ? <span className={kind === "modify" ? styles.mod : styles.ins}>{proposedText}</span> : null}
    </div>
  );
};
