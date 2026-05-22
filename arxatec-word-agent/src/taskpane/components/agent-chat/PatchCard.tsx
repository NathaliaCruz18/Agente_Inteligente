import * as React from "react";
import {
  Button,
  Text,
  tokens,
  makeStyles,
  mergeClasses,
  shorthands,
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionPanel,
} from "@fluentui/react-components";
import { Checkmark24Regular, Dismiss24Regular, ChevronDown24Regular } from "@fluentui/react-icons";

import type { LegalPatchCard } from "../../../types/legalPatch";
import { DiffText } from "./DiffText";

const useStyles = makeStyles({
  card: {
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    ...shorthands.margin(tokens.spacingVerticalS, "0"),
  },
  cardAccepted: {
    ...shorthands.border("1px", "solid", tokens.colorPaletteGreenForeground3),
    opacity: 0.85,
  },
  cardRejected: {
    opacity: 0.55,
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
  },
  actions: {
    display: "flex",
    gap: tokens.spacingHorizontalXS,
    flexShrink: 0,
  },
  meta: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase100,
    marginTop: tokens.spacingVerticalXS,
  },
});

export const PatchCard: React.FC<{
  card: LegalPatchCard;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
}> = ({ card, onAccept, onReject }) => {
  const styles = useStyles();
  const cardClass = mergeClasses(
    styles.card,
    card.status === "accepted" && styles.cardAccepted,
    card.status === "rejected" && styles.cardRejected,
  );

  return (
    <div className={cardClass}>
      <div className={styles.header}>
        <div>
          <Text weight="semibold" size={300}>
            {card.title}
          </Text>
          <div className={styles.meta}>{card.kind}</div>
        </div>
        {card.status === "pending" ? (
          <div className={styles.actions}>
            <Button
              appearance="subtle"
              icon={<Dismiss24Regular />}
              title="Rechazar"
              onClick={() => onReject(card.id)}
            />
            <Button
              appearance="primary"
              icon={<Checkmark24Regular />}
              title="Aceptar"
              onClick={() => onAccept(card.id)}
            />
          </div>
        ) : (
          <Text size={200}>{card.status === "accepted" ? "Aceptado" : "Rechazado"}</Text>
        )}
      </div>

      <DiffText originalText={card.originalText} proposedText={card.proposedText} kind={card.kind} />

      {(card.legalBasis || card.reasoning || (card.citations?.length ?? 0) > 0) && (
        <Accordion collapsible>
          <AccordionItem value="detail">
            <AccordionHeader expandIcon={<ChevronDown24Regular />}>
              Fundamento jurídico
            </AccordionHeader>
            <AccordionPanel>
              {card.legalBasis ? <Text block>{card.legalBasis}</Text> : null}
              {card.reasoning ? (
                <Text block size={200} style={{ marginTop: tokens.spacingVerticalXS }}>
                  {card.reasoning}
                </Text>
              ) : null}
              {card.citations?.map((c) => (
                <Text key={c.label} block size={200}>
                  · {c.label}
                </Text>
              ))}
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
};
