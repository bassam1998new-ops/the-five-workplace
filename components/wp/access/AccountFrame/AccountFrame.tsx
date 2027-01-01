"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import type { ReactElement, ReactNode } from "react";
import { playInView } from "../../../../lib/wp/design/play-in-view";
import { LanguageSwitch } from "./LanguageSwitch";
import { StepDots, type Step } from "./StepDots";

interface AccountFrameProps {
  /** Words on the picture. The pages that greet a person have their own. */
  readonly hero?: { readonly title: string; readonly line: string };
  readonly title: string;
  readonly line?: ReactNode;
  /** A picture above the title, which then stands in the middle. */
  readonly art?: string;
  readonly steps?: readonly Step[];
  /** At the end of the top bar. */
  readonly aside?: ReactNode;
  /** For a page somebody may open before we know their language. */
  readonly switchesLanguage?: boolean;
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

type HeadingProps = Pick<AccountFrameProps, "title" | "line" | "art">;

function Heading({ title, line, art }: HeadingProps): ReactElement {
  return (
    <div className={`grid gap-2.5 ${art === undefined ? "" : "justify-items-center text-center"}`}>
      {art !== undefined && (
        // The pictures have a white ground, so by night they stand on a white disc.
        <Image
          src={art}
          alt=""
          width={124}
          height={124}
          className="size-31 rounded-pill object-cover mix-blend-multiply in-[.t-night]:mix-blend-normal"
        />
      )}
      <h1 className="font-head text-title-xl font-extrabold text-balance text-head wrap-anywhere">{title}</h1>
      {line !== undefined && <p className="text-body text-quiet wrap-anywhere">{line}</p>}
    </div>
  );
}

function Foot({ switchesLanguage }: Pick<AccountFrameProps, "switchesLanguage">): ReactElement {
  const t = useTranslations("access");
  return (
    <footer className="flex justify-center gap-1 p-3.5 text-caption text-quiet">
      <a className="wp-ring rounded-md hover:text-head" href="/terms">
        {t("terms")}
      </a>
      <span aria-hidden="true">·</span>
      <a className="wp-ring rounded-md hover:text-head" href="/privacy">
        {t("privacy")}
      </a>
      {switchesLanguage && (
        <>
          <span aria-hidden="true" className="me-4">
            ·
          </span>
          <LanguageSwitch />
        </>
      )}
    </footer>
  );
}

/** The frame of every page before the office: the floating office, the mark and one column of content. */
export function AccountFrame({
  hero,
  steps,
  aside,
  switchesLanguage,
  children,
  ...heading
}: AccountFrameProps): ReactElement {
  const t = useTranslations("access");
  return (
    <div className="grid h-dvh gap-3 bg-surface p-3 in-[.t-night]:bg-black lg:grid-cols-[52%_1fr]">
      <Hero {...(hero ?? { title: t("heroTitle"), line: t("heroLine") })} />
      <div className="flex min-h-0 flex-col overflow-auto">
        <div className="flex flex-wrap items-center justify-between pe-4">
          <Brand name={t("product")} />
          {aside !== undefined && <div className="px-4 text-label font-semibold sm:px-0">{aside}</div>}
        </div>
        <main className="grid flex-1 place-items-center px-4 py-4 sm:px-8">
          <div className="grid w-full max-w-102.5 gap-4">
            {steps !== undefined && <StepDots steps={steps} />}
            <Heading {...heading} />
            {children}
          </div>
        </main>
        <Foot {...(switchesLanguage !== undefined && { switchesLanguage })} />
      </div>
    </div>
  );
}
