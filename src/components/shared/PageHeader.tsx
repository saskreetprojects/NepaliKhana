type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
};

export function PageHeader({ eyebrow, title, subtitle }: PageHeaderProps) {
  return (
    <header className="np-page__header">
      <div className="np-page__container">
        {eyebrow && <span className="np-page__eyebrow">{eyebrow}</span>}
        <h1 className="np-page__title">{title}</h1>
        {subtitle && <p className="np-page__subtitle">{subtitle}</p>}
      </div>
    </header>
  );
}
