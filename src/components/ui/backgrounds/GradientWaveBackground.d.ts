// Types for the .jsx file beside this one, so it imports cleanly into a
// strict TypeScript project. Keep in step with that file's props.
import type { CSSProperties, JSX } from "react";

export interface GradientWaveBackgroundProps {
  deepColor?: string;
  midColor?: string;
  lineColor?: string;
  edgeColor?: string;
  speed?: number;
  scale?: number;
  refract?: number;
  ripple?: number;
  bloomStrength?: number;
  threshold?: number;
  exposure?: number;
  className?: string;
  style?: CSSProperties;
}

export default function GradientWaveBackground(props: GradientWaveBackgroundProps): JSX.Element;
