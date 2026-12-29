// Types for the .jsx file beside this one, so it imports cleanly into a
// strict TypeScript project. Keep in step with that file's props.
import type { JSX } from "react";

export interface AnimatedSearchDemoProps {
  /** Force a theme; null follows the page. */
  mode?: "light" | "dark" | null;
  placeholder?: string;
  /** Called with the query on every keystroke, and with "" when cleared. */
  onSearch?: ((query: string) => void) | null;
  className?: string;
}

export default function AnimatedSearchDemo(props: AnimatedSearchDemoProps): JSX.Element;
