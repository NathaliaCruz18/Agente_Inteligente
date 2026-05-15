export const WeekHorizontalLines = () => {
  const generateTimeSlots = () => {
    const slots = [];

    // First empty slot for the header
    slots.push(<div key="header" className="row-end-1 h-7" />);

    for (let hour = 0; hour < 24; hour++) {
      for (let halfHour = 0; halfHour < 2; halfHour++) {
        // Just empty slots, no labels
        slots.push(<div key={`${hour}-${halfHour}`} />);
      }
    }

    return slots;
  };

  return (
    <div
      style={{ gridTemplateRows: "repeat(48, minmax(30px, 1fr))" }}
      className="col-start-1 col-end-2 row-start-1 grid divide-y divide-muted"
    >
      {generateTimeSlots()}
    </div>
  );
};
