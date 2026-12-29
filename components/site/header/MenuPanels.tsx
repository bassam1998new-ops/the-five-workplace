import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import splitGrid from "../split-intro-grid.module.css";
import styles from "./header.module.css";
import { PHONE_LINKS, PRODUCT_CARDS, SUITE_PRODUCTS, type SuiteProduct } from "./items";

interface MenuPanelProps {
  readonly id: string;
  readonly open: boolean;
  readonly onClose: () => void;
}

interface SuiteCardProps {
  readonly product: SuiteProduct;
  readonly order: number;
  readonly onClose: () => void;
}

const SUITE_MENU_CLASS = [styles["menu"], styles["prod"]].filter(Boolean).join(" ");

function SuiteCard({ product, order, onClose }: SuiteCardProps): ReactElement {
  const cardStyle = { "--c": product.colour, "--k": order } as CSSProperties;
  const content: ReactNode = (
    <>
      <b>
        {product.title}
        {product.soon ? (
          <>
            {" "}
            <em>Soon</em>
          </>
        ) : null}
      </b>
      <span>{product.description}</span>
      <Image
        src={product.picture.src}
        width={product.picture.width}
        height={product.picture.height}
        alt=""
        loading="lazy"
        sizes="(max-width: 560px) 132px, (max-width: 1020px) 48vw, 290px"
      />
    </>
  );

  if (product.external || product.href === "/contact#finance" || product.href === "/contact#sales") {
    return (
      <a href={product.href} style={cardStyle} onClick={onClose}>
        {content}
      </a>
    );
  }

  return (
    <Link
      href={product.href}
      style={cardStyle}
      aria-current={product.current ? "true" : undefined}
      onClick={onClose}
    >
      {content}
    </Link>
  );
}

/** The Product dropdown on desktop and the full navigation sheet on phones. */
export function ProductMenu({ id, open, onClose }: MenuPanelProps): ReactElement {
  return (
    <div className={styles["menu"]} id={id} hidden={!open}>
      <div className={styles["menuCard"]} data-menu-card="">
        <div className={styles["grid"]}>
          {PRODUCT_CARDS.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              style={{ "--c": card.colour } as CSSProperties}
              onClick={onClose}
            >
              <b>{card.title}</b>
              <span>{card.description}</span>
              <Image
                src={card.picture.src}
                width={card.picture.width}
                height={card.picture.height}
                alt=""
                loading="lazy"
                sizes="(max-width: 1020px) 48vw, 300px"
              />
            </Link>
          ))}
        </div>
        <div className={styles["phoneLinks"]}>
          {PHONE_LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={onClose}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The Five product switcher opened by the glowing Workplace pill. */
export function SuiteMenu({ id, open, onClose }: MenuPanelProps): ReactElement {
  return (
    <div className={SUITE_MENU_CLASS} id={id} hidden={!open}>
      <div className={styles["menuCard"]} data-menu-card="">
        <div className={`${String(styles["suiteIntro"])} ${String(splitGrid["splitIntro"])}`}>
          <h2>Everything your company needs, in one place</h2>
          <p>
            One Five account. Choose the products you need; access stays separate.{" "}
            <Link href="/workplace-hr" onClick={onClose}>
              Workplace and HR together.
            </Link>
          </p>
        </div>
        <div className={styles["grid"]}>
          {SUITE_PRODUCTS.map((product, index) => (
            <SuiteCard key={product.title} product={product} order={index} onClose={onClose} />
          ))}
        </div>
      </div>
    </div>
  );
}
