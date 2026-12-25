import type { ReactElement } from "react";

export function Row(): ReactElement {
  return (
    <div className="flex md:-ms-2 text-start rounded-lg border-line" style={{ paddingInlineEnd: 8 }}>
      right-to-left
    </div>
  );
}
