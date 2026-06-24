import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Container, Button } from '../components/primitives';
import { SPRING_SOFT } from '../components/primitives/motion';

/**
 * Top navigation — §2 of the content draft.
 * Sticky bar: "Radius" wordmark with a small "by Ryder", the section anchors
 * (How it works, Personas, Agents, Product), and a primary CTA
 * ("Talk to your Ryder team", §9 closing CTA → #closing).
 *
 * Quiet and Linear-restrained: a translucent canvas backdrop that solidifies
 * and grows a hairline bottom border once the page scrolls. A compact menu
 * button takes over below the lg (960px) breakpoint. Red appears in exactly
 * one place here — the primary CTA fill (reserved red role #3).
 *
 * Sleek motion (all transform/opacity, in-flight only, reduced-motion safe):
 * • Section links grow a left-origin underline (scaleX) on hover/focus.
 * • A 1px red scroll-progress hairline rides the nav's bottom edge, scaling
 *   0→1 across the page (origin-left), smoothed by a spring.
 * • The mobile drawer springs open with a staggered link cascade.
 */

interface NavLink {
  href: string;
  label: string;
}

const LINKS: NavLink[] = [
  { href: '#the-gap', label: 'How it works' },
  { href: '#personas', label: 'Personas' },
  { href: '#agents', label: 'Agents' },
  { href: '#product', label: 'Product' },
];

const NAV_HEIGHT = 64;

// Per-item entrance for the mobile drawer cascade. Soft spring, transform +
// opacity only. The parent gates this off under reduced motion (initial=false).
const drawerItem = {
  hidden: { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0, transition: SPRING_SOFT },
};

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  // Scroll-progress hairline pinned to the nav's bottom edge. Transform-only
  // (scaleX, origin-left), smoothed by a spring so it glides rather than snaps.
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.5,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu on resize up to desktop or on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        // Return focus to the control that opened the drawer.
        toggleRef.current?.focus();
      }
    };
    const mq = window.matchMedia('(min-width: 960px)');
    const onChange = () => {
      if (mq.matches) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onChange);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className="rds-nav"
      data-scrolled={scrolled ? 'true' : 'false'}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: scrolled
          ? 'color-mix(in srgb, var(--color-canvas) 82%, transparent)'
          : 'color-mix(in srgb, var(--color-canvas) 64%, transparent)',
        backdropFilter: 'blur(12px) saturate(1.4)',
        WebkitBackdropFilter: 'blur(12px) saturate(1.4)',
        borderBottom: `1px solid ${scrolled ? 'var(--color-border)' : 'transparent'}`,
        boxShadow: scrolled ? 'var(--shadow-sm)' : 'none',
        transition:
          'background var(--dur-base) var(--ease-out), border-color var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out)',
      }}
    >
      {/* Skip link for keyboard users */}
      <a href="#hero" className="rds-nav__skip">
        Skip to content
      </a>

      {/* Scroll-progress hairline — 1px red, rides the nav's bottom edge and
          fills 0→100% with page scroll (scaleX, origin-left). Decorative; skips
          entirely under reduced motion. */}
      {reduce ? null : (
        <motion.div
          aria-hidden
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: -1,
            height: 2,
            transformOrigin: '0% 50%',
            scaleX: progress,
            background: 'var(--color-accent)',
            boxShadow: 'var(--shadow-accent)',
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      )}

      <Container>
        <nav
          aria-label="Primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: NAV_HEIGHT,
            gap: 'var(--space-5)',
          }}
        >
          {/* Wordmark: "Radius" product name + the real Ryder logo as the
              "by Ryder" endorsement. */}
          <a
            href="#hero"
            onClick={closeMenu}
            aria-label="Radius by Ryder—home"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontWeight: 700,
                color: 'var(--color-ink)',
                fontSize: 'var(--text-h3)',
                letterSpacing: '-0.012em',
                lineHeight: 1,
              }}
            >
              Radius
            </span>
            <span
              aria-hidden
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                paddingLeft: 'var(--space-3)',
                borderLeft: '1px solid var(--color-border)',
                lineHeight: 1,
              }}
            >
              <span
                style={{
                  fontWeight: 500,
                  color: 'var(--color-faint)',
                  fontSize: 'var(--text-cap)',
                  letterSpacing: '0.01em',
                  lineHeight: 1,
                }}
              >
                by
              </span>
              <img
                src="/brand/logo-ryder.svg"
                alt="Ryder"
                height={22}
                style={{ height: 22, width: 'auto', display: 'block' }}
              />
            </span>
          </a>

          {/* Desktop anchor links — hidden below 960px via CSS */}
          <ul className="rds-nav__links" aria-label="Sections">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="rds-nav__link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Right cluster: CTA (desktop) + menu toggle (mobile) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexShrink: 0 }}>
            <span className="rds-nav__cta-desktop">
              <Button variant="primary" size="md" href="#closing">
                Talk to your Ryder team
              </Button>
            </span>

            <button
              ref={toggleRef}
              type="button"
              className="rds-nav__toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="rds-nav-mobile"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span aria-hidden style={{ display: 'inline-flex' }}>
                {menuOpen ? (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M5 5l10 10M15 5L5 15"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M3 6h14M3 10h14M3 14h14"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </span>
            </button>
          </div>
        </nav>
      </Container>

      {/* Mobile drawer — only rendered/animated below 960px. Springs open with
          a staggered link cascade; collapses to an instant show under reduced
          motion. `hidden` keeps it out of the a11y tree + tab order when shut. */}
      <div
        id="rds-nav-mobile"
        className="rds-nav__mobile"
        data-open={menuOpen ? 'true' : 'false'}
        hidden={!menuOpen}
      >
        <Container>
          <motion.ul
            initial={false}
            animate={reduce ? 'visible' : menuOpen ? 'visible' : 'hidden'}
            variants={{
              hidden: {},
              visible: reduce
                ? {}
                : { transition: { staggerChildren: 0.05, delayChildren: 0.04 } },
            }}
            style={{ listStyle: 'none', margin: 0, padding: 'var(--space-4) 0', display: 'grid', gap: 'var(--space-1)' }}
          >
            {LINKS.map((link) => (
              <motion.li key={link.href} variants={reduce ? undefined : drawerItem}>
                <a href={link.href} className="rds-nav__mobile-link" onClick={closeMenu}>
                  {link.label}
                </a>
              </motion.li>
            ))}
            <motion.li variants={reduce ? undefined : drawerItem} style={{ marginTop: 'var(--space-3)' }}>
              <Button variant="primary" size="lg" href="#closing" onClick={closeMenu} className="rds-nav__mobile-cta">
                Talk to your Ryder team
              </Button>
            </motion.li>
          </motion.ul>
        </Container>
      </div>

      {/* Scoped styles — responsive behavior + reduced-motion. */}
      <style>{`
        .rds-nav__skip {
          position: absolute;
          left: var(--space-4);
          top: -48px;
          z-index: 60;
          background: var(--color-surface);
          color: var(--color-ink);
          border: 1px solid var(--color-border-strong);
          border-radius: var(--radius-md);
          padding: var(--space-2) var(--space-4);
          font-size: var(--text-sm);
          font-weight: 600;
          text-decoration: none;
          transition: top var(--dur-fast) var(--ease-out);
        }
        .rds-nav__skip:focus-visible {
          top: var(--space-2);
          outline: 2px solid var(--color-focus-ring);
          outline-offset: 2px;
        }

        .rds-nav__links {
          display: none;
          list-style: none;
          margin: 0;
          padding: 0;
          align-items: center;
          gap: var(--space-1);
        }
        .rds-nav__link {
          position: relative;
          display: inline-flex;
          align-items: center;
          padding: var(--space-2) var(--space-3);
          border-radius: var(--radius-md);
          color: var(--color-muted);
          font-size: var(--text-sm);
          font-weight: 500;
          text-decoration: none;
          white-space: nowrap;
          transition: color var(--dur-fast) var(--ease-out);
        }
        /* Left-origin underline — transform-only (scaleX), springy ease. The
           sole hover affordance now (no bg fill); reads cleaner and animates
           on the compositor. */
        .rds-nav__link::after {
          content: '';
          position: absolute;
          left: var(--space-3);
          right: var(--space-3);
          bottom: calc(var(--space-2) - 3px);
          height: 1.5px;
          border-radius: 1px;
          background: var(--color-ink);
          transform: scaleX(0);
          transform-origin: 0% 50%;
          transition: transform var(--dur-base) var(--ease-emph);
        }
        .rds-nav__link:hover,
        .rds-nav__link:focus-visible {
          color: var(--color-ink);
        }
        .rds-nav__link:hover::after,
        .rds-nav__link:focus-visible::after {
          transform: scaleX(1);
        }
        .rds-nav__link:focus-visible {
          outline: 2px solid var(--color-focus-ring);
          outline-offset: 2px;
        }

        .rds-nav__cta-desktop { display: none; }

        .rds-nav__toggle {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          border: 1px solid var(--color-border);
          background: var(--color-surface);
          color: var(--color-ink);
          cursor: pointer;
          transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-emph);
        }
        .rds-nav__toggle:hover {
          background: var(--color-surface-sunken);
          border-color: var(--color-border-strong);
        }
        .rds-nav__toggle:active { transform: scale(0.94); }
        .rds-nav__toggle:focus-visible {
          outline: 2px solid var(--color-focus-ring);
          outline-offset: 2px;
        }

        .rds-nav__mobile {
          overflow: hidden;
          border-bottom: 1px solid var(--color-border);
          background: color-mix(in srgb, var(--color-canvas) 96%, transparent);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        .rds-nav__mobile-link {
          display: block;
          padding: var(--space-3) var(--space-3);
          border-radius: var(--radius-md);
          color: var(--color-body);
          font-size: var(--text-body);
          font-weight: 500;
          text-decoration: none;
          transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
        }
        .rds-nav__mobile-link:hover {
          background: var(--color-surface-sunken);
          color: var(--color-ink);
        }
        .rds-nav__mobile-link:focus-visible {
          outline: 2px solid var(--color-focus-ring);
          outline-offset: 2px;
        }
        .rds-nav__mobile-cta { width: 100%; justify-content: center; }

        @media (min-width: 960px) {
          .rds-nav__links { display: flex; }
          .rds-nav__cta-desktop { display: inline-flex; }
          .rds-nav__toggle { display: none; }
          .rds-nav__mobile { display: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .rds-nav, .rds-nav__skip, .rds-nav__link, .rds-nav__link::after,
          .rds-nav__toggle, .rds-nav__mobile-link {
            transition: none;
          }
          /* Underline appears instantly on hover/focus rather than animating. */
          .rds-nav__link:hover::after,
          .rds-nav__link:focus-visible::after {
            transform: scaleX(1);
          }
          .rds-nav__toggle:active { transform: none; }
          .rds-nav__mobile { animation: none; }
        }
      `}</style>
    </header>
  );
}
