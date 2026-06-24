import { Container } from '../components/primitives';

/**
 * Footer — quiet, low-contrast close to the page (draft §10 "infrastructure, not
 * logistics" tone). Carries the Radius / Ryder mark, the section anchor links, and
 * the honest integrity line: "Illustrative — this site previews where Radius is
 * headed." Neutral throughout; no red (the four reserved red roles live above).
 */

const NAV_LINKS: { label: string; href: string }[] = [
  { label: 'How it works', href: '#the-gap' },
  { label: 'See it work', href: '#personas' },
  { label: 'Agents', href: '#agents' },
  { label: 'Product', href: '#product' },
];

const linkStyle: React.CSSProperties = {
  color: 'var(--color-muted)',
  fontSize: 'var(--text-sm)',
  textDecoration: 'none',
  transition: 'color var(--dur-fast) var(--ease-out)',
};

export default function Footer() {
  return (
    <footer
      style={{
        background: 'var(--color-surface-2)',
        borderTop: '1px solid var(--color-border)',
        paddingBlock: 'var(--space-8)',
      }}
    >
      <Container>
        {/* Top row: mark + anchor links */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-5)',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <span
              style={{
                fontWeight: 700,
                color: 'var(--color-ink)',
                fontSize: 'var(--text-h3)',
                letterSpacing: '-0.012em',
              }}
            >
              Radius
            </span>
            <span
              style={{
                fontSize: 'var(--text-cap)',
                color: 'var(--color-muted)',
                letterSpacing: '0.01em',
              }}
            >
              An AI capability layer over Radius. By Ryder.
            </span>
          </div>

          <nav aria-label="Footer">
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-4) var(--space-5)',
                maxWidth: 420,
              }}
            >
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    style={linkStyle}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-ink)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-muted)';
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.color = 'var(--color-ink)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.color = 'var(--color-muted)';
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Divider */}
        <hr
          style={{
            border: 0,
            borderTop: '1px solid var(--color-divider)',
            marginBlock: 'var(--space-6)',
          }}
        />

        {/* Bottom row: integrity line + legal */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-3) var(--space-5)',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-mono)',
              color: 'var(--color-faint)',
            }}
          >
            Illustrative—this site previews where Radius is headed.
          </span>
          <span
            style={{
              fontSize: 'var(--text-cap)',
              color: 'var(--color-faint)',
            }}
          >
            © {new Date().getFullYear()} Ryder System, Inc.
          </span>
        </div>
      </Container>
    </footer>
  );
}
