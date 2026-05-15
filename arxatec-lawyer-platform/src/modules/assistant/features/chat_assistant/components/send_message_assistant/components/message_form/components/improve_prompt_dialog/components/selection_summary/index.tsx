interface Props {
  selected: number;
  total: number;
}

export const SelectionSummary = ({ selected, total }: Props) => {
  if (total === 0) return null;
  return (
    <p className="mb-3 text-xs text-muted-foreground">
      Seleccionadas {selected} de {total} respuestas.
    </p>
  );
};
