/** The checks' one place that writes to the terminal. */
export function say(line: string): void {
  console.log(line);
}

export function shout(line: string): void {
  console.error(line);
}
