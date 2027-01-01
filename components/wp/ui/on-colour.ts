/*
 * Colour cards and paper bars keep their colour at night, so the parts on them must not follow
 * the theme: text is ink, the main button is ink and the fills of the parts on them stay light.
 * Errors keep their day red, because the night one is too faint on a light ground.
 * The surface is white there too, because presence dots are too faint on the room colours without a white ring.
 */
export const ON_COLOUR =
  "text-signal-ink [--wp-color-surface:var(--wp-color-signal-paper)] [--wp-color-danger-text:#C4352B] [--wp-color-red:#D6453A] [--wp-color-head:var(--wp-color-signal-ink)] [--wp-color-quiet:var(--wp-color-signal-ink)] [--wp-color-text:var(--wp-color-signal-ink)] [--wp-color-cta-bg:var(--wp-color-signal-ink)] [--wp-color-cta-fg:var(--wp-color-signal-paper)] [--wp-color-surface2:color-mix(in_srgb,var(--wp-color-signal-ink)_5%,var(--wp-color-signal-paper))]";
