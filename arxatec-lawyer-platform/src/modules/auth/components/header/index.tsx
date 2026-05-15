interface Props {
  title: string;
  description: string;
}

export const Header: React.FC<Props> = ({ title, description }) => {
  return (
    <div>
      <h1 className="lg:text-lg text-base font-medium text-center">{title}</h1>
      <p className="text-sm text-secondary-foreground text-center">
        {description}
      </p>
    </div>
  );
};
