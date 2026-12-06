import { Link } from '@/i18n/navigation';
import { site } from '@/lib/site';

type SiteHeaderProps = {
  languageSwitcher: React.ReactNode;
};

export function SiteHeader({ languageSwitcher }: SiteHeaderProps) {
  return (
    <header className="border-b border-secondary/40 bg-background">
      <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2" aria-label={site.name}>
          <span
            aria-hidden="true"
            className="size-2.5 rotate-45 rounded-[2px] bg-secondary"
          />
          <span className="text-xl font-bold tracking-tight text-accent">{site.name}</span>
        </Link>
        {languageSwitcher}
      </div>
    </header>
  );
}
