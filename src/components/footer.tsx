"use client";

import type { CSSProperties } from "react";
import { useTheme } from "next-themes";
import { AsciiArtCanvas } from "./asciiart";
import { Eyebrow } from "./ui/eyebrow";
import { ThemeToggle } from "./theme-toggle";
import { useLanguage } from "./language-provider";
import { CONTENT, SOCIALS } from "@/lib/content";

const EMAIL = "abraao.teodosio@gmail.com";

// The footer is a distinct slab (--footer-bg); the ASCII logo backdrop must use
// that bg to stay invisible, with ink one step off full contrast per theme.
const FOOTER_BG_LIGHT = "#e8e5dc";
const FOOTER_BG_DARK = "#15171a";
const LOGO_LIGHT = "#1d2022";
const LOGO_DARK = "#e7e9e9";

/**
 * Contact/footer: a CTA block over an ASCII logo backdrop, three link columns
 * (Navigate / Connect / Email), a version strip,
 * and the editorial spotlight — hovering any link dims everything else.
 */
export function Footer() {
  const { resolvedTheme } = useTheme();
  const { lang } = useLanguage();
  const t = CONTENT[lang].contact;
  const isDark = resolvedTheme === "dark";

  return (
    <footer className="footer" id="contact">
      <div className="wrap">
        <div className="enter foot-hero">
          <div className="foot-logo-bg" aria-hidden="true">
            <AsciiArtCanvas
              art="logo"
              ripple
              source="abraão alves△"
              speed={1.3}
              scale={0.18}
              threshold={0.5}
              fontSize={10}
              color={isDark ? LOGO_DARK : LOGO_LIGHT}
              background={isDark ? FOOTER_BG_DARK : FOOTER_BG_LIGHT}
              className="aspect-square w-full"
              style={{ minHeight: 0 }}
            />
          </div>

          <div className="foot-hero-text">
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <div>
              {/* The card is the whole v1 page, so the name is its h1. Demote
                  to <p> when the Header/home sections return. */}
              <h1 className="foot-cta">Abraão Alves</h1>
              <p className="foot-role">{t.role}</p>
            </div>
            <p className="foot-sub">
              {t.cta.map((part, i) =>
                typeof part === "string" ? (
                  part
                ) : (
                  <span key={i} className={`foot-ink foot-ink--${part.tone}`}>
                    {part.text}
                  </span>
                )
              )}
            </p>
          </div>
        </div>

        <div className="foot-cols">
          {/* <Reveal className="foot-col">
            <h5>{t.navH}</h5>
            <ul>
              {t.navLinks.map(([label, href]) => (
                <li key={href}>
                  <Link href={localizeHref(href, lang)}>{label}</Link>
                </li>
              ))}
            </ul>
          </div> */}

          <div className="enter foot-col" style={{ "--enter-delay": "60ms" } as CSSProperties}>
            <h5>{t.connectH}</h5>
            <ul>
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label} <span className="ext">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="enter foot-col" style={{ "--enter-delay": "120ms" } as CSSProperties}>
            <h5>{t.emailH}</h5>
            <ul>
              <li>
                <a href={`mailto:${EMAIL}`}>
                  {EMAIL} <span className="ext">↗</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Theme switch lives in the footer, minimalist style — right-aligned,
              just above the © / version strip. */}
          <ThemeToggle className="foot-theme" />
        </div>

        {/* <div className="foot-bottom">
          <span className="c">© {new Date().getFullYear()} Abraão Alves</span>
          <span className="v">V2.0</span>
        </div> */}
      </div>
    </footer>
  );
}
