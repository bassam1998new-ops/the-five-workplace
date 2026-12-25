import type { ReactElement } from "react";
import { Modal, type ModalProps } from "../Dialog/modal";
import { cx } from "../cx";

export type SheetProps = ModalProps;

// The inline end is on the right in English and the left in Arabic, so both ways out of view flip.
const SIDE =
  "[--wp-leave-to:100%] [--wp-slide-from:100%] rtl:[--wp-leave-to:-100%] rtl:[--wp-slide-from:-100%]";

export function Sheet(props: SheetProps): ReactElement {
  return (
    <Modal
      {...props}
      className={cx(
        "wp-slide-in inset-y-0 end-0 w-[min(27.5rem,100%)] rounded-s-card [&>[data-scroll]]:flex-1",
        SIDE,
      )}
    />
  );
}
