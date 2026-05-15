export const WeekDaysHeader = () => {
  return (
    <div className="grid grid-cols-7 gap-px border-b border-border bg-muted text-center text-xs/6 font-semibold text-muted-foreground lg:flex-none">
      <div className="flex justify-center bg-background py-1">
        <span>Lun</span>
        <span className="sr-only sm:not-sr-only">es</span>
      </div>
      <div className="flex justify-center bg-background py-1">
        <span>Mar</span>
        <span className="sr-only sm:not-sr-only">tes</span>
      </div>
      <div className="flex justify-center bg-background py-1">
        <span>Mié</span>
        <span className="sr-only sm:not-sr-only">rcoles</span>
      </div>
      <div className="flex justify-center bg-background py-1">
        <span>Jue</span>
        <span className="sr-only sm:not-sr-only">ves</span>
      </div>
      <div className="flex justify-center bg-background py-1">
        <span>Vie</span>
        <span className="sr-only sm:not-sr-only">rnes</span>
      </div>
      <div className="flex justify-center bg-background py-1">
        <span>Sáb</span>
        <span className="sr-only sm:not-sr-only">ado</span>
      </div>
      <div className="flex justify-center bg-background py-1">
        <span>Dom</span>
        <span className="sr-only sm:not-sr-only">ingo</span>
      </div>
    </div>
  );
};
