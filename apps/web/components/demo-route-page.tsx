type DemoRoutePageProps = Readonly<{
  eyebrow: string;
  title: string;
  description: string;
}>;

export function DemoRoutePage({
  eyebrow,
  title,
  description,
}: DemoRoutePageProps) {
  return (
    <div className="mx-auto flex min-h-[calc(100svh-9rem)] w-full max-w-[1280px] items-start px-5 py-20 sm:px-10 sm:py-28 lg:px-16">
      <header className="max-w-3xl">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {eyebrow}
        </p>
        <h1 className="mt-6 text-balance text-5xl font-medium tracking-[-0.04em] sm:text-6xl">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
          {description}
        </p>
        <p className="mt-12 border-t pt-5 font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Demo content · Page ready for design
        </p>
      </header>
    </div>
  );
}
