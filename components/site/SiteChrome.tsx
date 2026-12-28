"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { AccountArea } from "@/components/AccountArea";
import type { SiteConfig } from "@/lib/site-config";
import { siteConfig as defaultConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

function samePath(current: string, href: string): boolean {
  const clean = (value: string) => (value.length > 1 ? value.replace(/\/$/, "") : value);
  return clean(current || "/") === clean(href);
}

export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const pathname = currentPath || usePathname() || "/";
  const strings = uiStringsFor(config.language);
  const [open, setOpen] = useState(false);
  const links = config.nav ?? [];
  const groups = config.footerGroups ?? [];

  return (
    <header className="site-header">
      <a className="site-brand" href="/">
        {config.brandLogo ? (
          <img className="brand-logo" src={config.brandLogo} alt="" width={36} height={36} />
        ) : null}
        <span>{config.brandName}</span>
      </a>
      <nav className="site-nav" aria-label={config.brandName}>
        {links.map((item) => (
          <a key={item.href} href={item.href} aria-current={samePath(pathname, item.href) ? "page" : undefined}>
            {item.label}
          </a>
        ))}
      </nav>
      <div className="site-header-end">
        <AccountArea />
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-drawer"
          onClick={() => setOpen((value) => !value)}
        >
          {strings.menu}
        </button>
      </div>
      {open ? (
        <div id="site-drawer" className="site-drawer">
          <nav aria-label={strings.menu}>
            {links.map((item) => (
              <a key={item.href} href={item.href} aria-current={samePath(pathname, item.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                {item.label}
              </a>
            ))}
            {groups.flatMap((group) =>
              group.links
                .filter((link) => !links.some((item) => item.href === link.href))
                .map((link) => (
                  <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                    {link.label}
                  </a>
                )),
            )}
          </nav>
          <AccountArea layout="list" />
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter({ config = defaultConfig }: { config?: SiteConfig }) {
  const groups = config.footerGroups ?? [];
  return (
    <footer className="site-footer">
      <div className="site-footer-groups">
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <p>{group.title}</p>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {config.footerNote ? <p className="site-footer-note">{config.footerNote}</p> : null}
    </footer>
  );
}

export function PageShell({ children, config = defaultConfig, currentPath }: { children: ReactNode; config?: SiteConfig; currentPath?: string }) {
  const strings = uiStringsFor(config.language);
  return (
    <>
      <a className="skip-link" href="#main">
        {strings.skip}
      </a>
      <SiteHeader config={config} currentPath={currentPath} />
      <main id="main">{children}</main>
      <SiteFooter config={config} />
    </>
  );
}
