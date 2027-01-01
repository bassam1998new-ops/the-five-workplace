"use client";

import { useTranslations } from "next-intl";
import type { ReactElement, ReactNode } from "react";
import { playInView } from "../../../../lib/wp/design/play-in-view";

interface AccountFrameProps {
  /** Words on the picture. The pages that greet a person have their own. */
  readonly hero?: { readonly title: string; readonly line: string };
  readonly title: string;
  readonly line?: string | undefined;
  readonly children?: ReactNode;
}

function Hero({ title, line }: { readonly title: string; readonly line: string }): ReactElement {
  return (
    <aside className="relative hidden overflow-hidden rounded-[28px] bg-[#17173a] lg:block">
      <video
        ref={playInView}
        className="absolute inset-0 size-full object-cover"
        poster="/wp/access/island.jpg"
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      >
        <source data-src="/wp/access/island.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-x-0 bottom-[9%] text-center text-signal-paper">
        <p className="font-head text-[31px]/[1.12] font-semibold tracking-[-0.022em]">{title}</p>
        <p className="mt-1.5 text-label opacity-72">{line}</p>
      </div>
    </aside>
  );
}

function Brand({ name }: { readonly name: string }): ReactElement {
  return (
    <div role="img" aria-label={name} className="flex items-center gap-3 px-4 py-3 text-head">
      <span className="h-4.25 w-19.25 bg-current [mask:url(/wp/brand/the-five.png)_0_50%/contain_no-repeat]" />
      <span className="h-4 w-px bg-line" />
      <span className="font-head text-[17px]/none font-semibold">Workplace</span>
    </div>
  );
}

/** The frame of every page before the office: the floating office, the mark and one column of content. */
export function AccountFrame({ hero, title, line, children }: AccountFrameProps): ReactElement {
  const t = useTranslations("access");
  return (
    <div className="grid h-dvh gap-3 bg-surface in-[.t-night]:bg-black p-3 lg:grid-cols-[52%_1fr]">
      <Hero {...(hero ?? { title: t("heroTitle"), line: t("heroLine") })} />
      <div className="flex min-h-0 flex-col overflow-auto">
        <Brand name={t("product")} />
        <main className="grid flex-1 place-items-center px-4 py-4 sm:px-8">
          <div className="grid w-full max-w-102.5 gap-4">
            <div className="grid gap-2.5">
              <h1 className="font-head text-title-xl font-extrabold text-balance text-head wrap-anywhere">
                {title}
              </h1>
              {line !== undefined && <p className="text-body text-quiet wrap-anywhere">{line}</p>}
            </div>
            {children}
          </div>
        </main>
        <footer className="flex justify-center gap-1 p-3.5 text-caption text-quiet">
          <a className="wp-ring rounded-md hover:text-head" href="/terms">
            {t("terms")}
          </a>
          <span aria-hidden="true">·</span>
          <a className="wp-ring rounded-md hover:text-head" href="/privacy">
            {t("privacy")}
          </a>
        </footer>
      </div>
    </div>
  );
}
