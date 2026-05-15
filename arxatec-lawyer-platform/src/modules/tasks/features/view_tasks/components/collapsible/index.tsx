interface Props {
  open: boolean;
  children: React.ReactNode;
  className?: string;
}

export const Collapsible = ({ open, children, className = "" }: Props) => {
  return (
    <div
      data-state={open ? "open" : "closed"}
      className={[
        "grid",
        "transition-[grid-template-rows] duration-200 ease-out",
        "data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]",
        className,
      ].join(" ")}
    >
      <div className="overflow-hidden">
        <div
          data-state={open ? "open" : "closed"}
          className={[
            "transition-[opacity,transform] duration-200 ease-out",
            "data-[state=closed]:opacity-0 data-[state=open]:opacity-100",
            "data-[state=closed]:-translate-y-1 data-[state=open]:translate-y-0",
          ].join(" ")}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
