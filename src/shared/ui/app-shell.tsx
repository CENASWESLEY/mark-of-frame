"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { LockKeyhole, Menu, Plus, X } from "lucide-react";
import styles from "./app-shell.module.css";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigationId = useId();
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
      menuButton.current?.focus();
    };
    const desktop = window.matchMedia("(min-width: 769px)");
    const onResize = () => {
      if (desktop.matches) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", close);
    window.addEventListener("hashchange", close);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", close);
      window.removeEventListener("hashchange", close);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  return (
    <div className={styles.shell}>
      <a
        href="#main-content"
        className="skipLink"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("main-content");
          main?.focus({ preventScroll: true });
          main?.scrollIntoView({ block: "start" });
        }}
      >
        ข้ามไปเนื้อหา
      </a>
      <header
        ref={header}
        className={styles.header}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setMenuOpen(false);
        }}
      >
        <Link
          href="/"
          className={styles.brand}
          onClick={() => setMenuOpen(false)}
        >
          <span className={styles.brandName}>Entertaiment</span>
          <span className={styles.brandSignature}>MARK OF FRAME</span>
        </Link>
        <button
          ref={menuButton}
          type="button"
          className={styles.menuToggle}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls={navigationId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X size={24} aria-hidden="true" />
          ) : (
            <Menu size={24} aria-hidden="true" />
          )}
        </button>
        <div
          id={navigationId}
          className={styles.navigation}
          data-open={menuOpen}
        >
          <nav aria-label="เมนูหลัก" className={styles.nav}>
            {[
              { href: "/", label: "The Hall" },
              { href: "/library", label: "Library" },
              { href: "/year", label: "Year in Review" },
              { href: "/journal", label: "Memories" },
              { href: "/manage", label: "Manage" },
              { href: "/settings", label: "Settings" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className={styles.actions}>
            <Link
              href="/manage?add=1#add-entry"
              className="button buttonSmall"
              onClick={() => {
                setMenuOpen(false);
                // A same-URL navigation must also reveal a manually closed native disclosure.
                if (pathname === "/manage") {
                  const editor = document
                    .getElementById("add-entry")
                    ?.closest("details");
                  if (editor) editor.open = true;
                }
              }}
            >
              <Plus size={16} aria-hidden="true" />
              Add title
            </Link>
          </div>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className={`${styles.main} ${pathname === "/" ? styles.homeMain : ""}`}
      >
        {children}
      </main>
      <footer className={styles.footer}>
        <span className={styles.footerBrand}>MARK OF FRAME</span>
        <span>Our lives, told in the stories we keep.</span>
        <span>
          <LockKeyhole size={12} aria-hidden="true" /> Local, personal, yours.
        </span>
      </footer>
    </div>
  );
}
