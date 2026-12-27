"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useId, useRef, useState, type ReactElement } from "react";
import "../site.css";
import styles from "./header.module.css";
import { TOP_LINKS } from "./items";
import { ProductMenu, SuiteMenu } from "./MenuPanels";
import { useDismissMenu, type MenuId } from "./use-header-menus";

const DESKTOP_LINK_CLASS = [styles["link"], styles["desktop"]].filter(Boolean).join(" ");
const MOBILE_BUTTON_CLASS = [styles["link"], styles["mobile"]].filter(Boolean).join(" ");

function normalizePath(path: string | null): string {
  if (path === null) return "";
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

interface ChevronProps {
  readonly width: number;
  readonly height: number;
  readonly strokeWidth: number;
}

function Chevron({ width, height, strokeWidth }: ChevronProps): ReactElement {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 12 8"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 1.5l5 5 5-5" />
    </svg>
  );
}

interface TopBarProps {
  readonly pathname: string;
  readonly openMenu: MenuId | null;
  readonly menuId: string;
  readonly prodId: string;
  readonly onToggle: (menu: MenuId, trigger: HTMLButtonElement) => void;
}

function PhoneMenuButton({
  open,
  menuId,
  onToggle,
}: {
  readonly open: boolean;
  readonly menuId: string;
  readonly onToggle: (menu: MenuId, trigger: HTMLButtonElement) => void;
}): ReactElement {
  return (
    <button
      type="button"
      className={MOBILE_BUTTON_CLASS}
      data-menu-trigger="menu"
      aria-label="Menu"
      aria-expanded={open}
      aria-controls={menuId}
      onClick={(e) => {
        onToggle("menu", e.currentTarget);
      }}
    >
      <i />
      <i />
      <i />
    </button>
  );
}

function TopBar({ pathname, openMenu, menuId, prodId, onToggle }: TopBarProps): ReactElement {
  return (
    <div className={styles["bar"]}>
      <Link className={styles["logoLink"]} href="/" aria-label="The Five Workplace, home">
        <span className={styles["logo"]} />
      </Link>
      <button
        type="button"
        className={styles["neon"]}
        data-menu-trigger="prod"
        aria-expanded={openMenu === "prod"}
        aria-controls={prodId}
        onClick={(e) => {
          onToggle("prod", e.currentTarget);
        }}
      >
        <span>Workplace</span>
        <Chevron width={10} height={7} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        className={DESKTOP_LINK_CLASS}
        data-menu-trigger="menu"
        aria-expanded={openMenu === "menu"}
        aria-controls={menuId}
        onClick={(e) => {
          onToggle("menu", e.currentTarget);
        }}
      >
        Product <Chevron width={12} height={8} strokeWidth={2} />
      </button>
      {TOP_LINKS.map((link) => (
        <Link
          key={link.href}
          className={DESKTOP_LINK_CLASS}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
      <Link className={styles["cta"]} href="/start">
        Start free
      </Link>
      <PhoneMenuButton open={openMenu === "menu"} menuId={menuId} onToggle={onToggle} />
    </div>
  );
}

/** The sticky floating header shared by every marketing page. */
export function Header(): ReactElement {
  const pathname = normalizePath(usePathname());
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const menuId = useId();
  const prodId = useId();
  const navRef = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const close = useCallback((): void => {
    setOpenMenu(null);
  }, []);

  const toggle = useCallback((menu: MenuId, trigger: HTMLButtonElement): void => {
    setOpenMenu((current) => {
      if (current === menu) return null;
      lastTriggerRef.current = trigger;
      return menu;
    });
  }, []);

  useDismissMenu({ openMenu, navRef, lastTriggerRef, onClose: close });

  return (
    <nav ref={navRef} className={styles["nav"]} aria-label="Main">
      <TopBar pathname={pathname} openMenu={openMenu} menuId={menuId} prodId={prodId} onToggle={toggle} />
      <ProductMenu id={menuId} open={openMenu === "menu"} onClose={close} />
      <SuiteMenu id={prodId} open={openMenu === "prod"} onClose={close} />
    </nav>
  );
}
