import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  visible: boolean;
  onWordmarkClick: () => void;
  onOpenInquiry: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#index', label: 'Index' },
  { href: '#practice', label: 'Practice' },
  { href: '#contact', label: 'Contact' },
];

export function Header({
  visible,
  onWordmarkClick,
  onOpenInquiry,
  onNavigateSection,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{
        backgroundColor: 'rgba(245, 245, 242, 0.92)',
        backdropFilter: 'blur(12px)',
        borderColor: 'var(--color-rule)',
      }}
    >
      <div
        className="container-editorial flex items-center justify-between gap-8"
        style={{ height: 'var(--header-height)' }}
      >
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onWordmarkClick();
          }}
          className="font-display cursor-pointer whitespace-nowrap shrink-0 text-lg font-semibold tracking-tight transition-opacity hover:opacity-75"
          style={{ color: 'var(--color-ink)' }}
        >
          Nadia Kovács
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection(link.href);
              }}
              className="whitespace-nowrap shrink-0 text-sm font-medium transition-colors duration-200 hover:underline hover:underline-offset-4"
              style={{ color: 'var(--color-ink-secondary)' }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="hidden cursor-pointer whitespace-nowrap shrink-0 rounded-[var(--radius-control)] px-5 py-2.5 text-sm font-medium transition-colors duration-200 sm:inline-flex"
            style={{
              backgroundColor: 'var(--color-accent)',
              color: 'var(--color-accent-ink)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-accent-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--color-accent)';
            }}
          >
            Inquire
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border md:hidden"
            style={{
              borderColor: 'var(--color-rule-strong)',
              color: 'var(--color-ink)',
            }}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <div
          className="border-t md:hidden"
          style={{
            backgroundColor: 'var(--color-canvas)',
            borderColor: 'var(--color-rule)',
          }}
        >
          <nav aria-label="Mobile navigation" className="container-editorial flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  onNavigateSection(link.href);
                }}
                className="flex min-h-[44px] items-center text-base font-medium"
                style={{ color: 'var(--color-ink)' }}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenInquiry();
              }}
              className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[var(--radius-control)] px-5 py-2.5 text-sm font-medium"
              style={{
                backgroundColor: 'var(--color-accent)',
                color: 'var(--color-accent-ink)',
              }}
            >
              Inquire
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
