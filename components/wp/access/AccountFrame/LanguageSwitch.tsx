import { useLocale } from "next-intl";
import type { ReactElement } from "react";
import { localeCookie } from "../../../../lib/wp/shared/i18n/locale";
import { TextButton } from "../TextLink";

/** Names the other language in that language, so somebody who cannot read this page finds it. */
export function LanguageSwitch(): ReactElement {
  const other = useLocale() === "ar" ? "en" : "ar";
  return (
    <TextButton
      lang={other}
      onClick={() => {
        document.cookie = localeCookie(other);
        // The server writes the words, the direction and the letters of the whole page.
        window.location.reload();
      }}
    >
      {other === "ar" ? "العربية" : "English"}
    </TextButton>
  );
}
