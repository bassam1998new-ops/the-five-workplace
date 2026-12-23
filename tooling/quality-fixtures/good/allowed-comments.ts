// SPDX-License-Identifier: LicenseRef-Sample
/**
 * Reads a sample's settings. Doc comments on exported items are allowed.
 */
export function settings(text: string): unknown {
  // @ts-expect-error JSON.parse is called with a number on purpose to show a described ts-expect-error
  const fromNumber: unknown = JSON.parse(42);
  // eslint-disable-next-line no-console -- this sample shows the required reason after the two dashes
  console.info(fromNumber);
  // The settings file is written by hand, so a parse error is reported to the caller as is.
  return JSON.parse(text);
}
