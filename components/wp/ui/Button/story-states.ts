/** The states several parts share. Hover and pressed need a real pointer, so the picture tests make them. */
export const STATES = {
  on: { args: { defaultChecked: true } },
  disabled: { args: { disabled: true } },
  loading: { args: { loading: true } },
  inPopup: { parameters: { look: "popup" } },
  onInPopup: { args: { defaultChecked: true }, parameters: { look: "popup" } },
  focused: {
    play: ({ canvasElement }: { readonly canvasElement: Element }): void => {
      canvasElement.querySelector("button")?.focus();
    },
  },
};
