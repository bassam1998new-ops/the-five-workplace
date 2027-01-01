"use client";

import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Toaster } from "../../components/wp/ui";

/** The one place where the short messages of every page show. */
export function Toasts(): ReactElement {
  const t = useTranslations("access");
  return <Toaster label={t("notifications")} undoLabel={t("undo")} />;
}
