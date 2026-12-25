import type { ReactElement } from "react";
import { Modal, type ModalProps } from "./modal";

export type DialogProps = ModalProps;

export function Dialog(props: DialogProps): ReactElement {
  return (
    <Modal
      {...props}
      className="wp-rise inset-0 m-auto h-fit max-h-[calc(100%-2rem)] w-[min(28.75rem,calc(100%-2rem))] rounded-card"
    />
  );
}
