"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountArea } from "@/components/AccountArea";
import { SiteEvents } from "@/components/SiteEvents";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

function isCurrent(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href);
}

export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }) {
  const pathname = currentPath || usePathname() || "/";
  const strings = uiStringsFor(config.language);
  const [open, setOpen] = useState(false);
  const primary = config.nav.filter((item) => item.href !== "/" && item.label !== config.brandName);


  return (
    <header className="site-header">
      <a className="skip-link" href="#content">{strings.skip}</a>
      <Link href="/" className="site-brand" aria-label={config.brandName}>
        {config.brandLogo ? <img className="brand-logo" src={config.brandLogo} alt="" width={28} height={28} /> : null}
        <span className="brand-name">{config.brandName}</span>
      </Link>
      <nav className="site-nav desktop-nav" aria-label={config.brandName}>
          {primary.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
              {item.label}
            </Link>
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
          {open ? strings.close : strings.menuShort}
        </button>
      </div>
      {open ? (
        <nav id="site-drawer" className="site-drawer" aria-label={strings.menu}>
          {config.nav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <AccountArea layout="list" />
        </nav>
      ) : null}
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const strings = uiStringsFor(config.language);
  return (
    <footer className="site-footer">
      <SiteEvents />
      <div className="footer-groups">
        {(config.footerGroups ?? []).map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <p>{group.title}</p>
            {group.links.map((link) => (
              <Link key={link.href} href={link.href}>{link.label}</Link>
            ))}
          </nav>
        ))}
      </div>
      <p className="footer-note">{config.footerNote || strings.footerNote}</p>
    </footer>
  );
}

export function PageShell({
  config,
  currentPath,
  children,
}: {
  config: SiteConfig;
  currentPath?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader config={config} currentPath={currentPath} />
      <main id="content">{children}</main>
      <SiteFooter config={config} />
    </>
  );
}
