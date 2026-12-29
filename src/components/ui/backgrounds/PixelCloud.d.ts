// Types for the .jsx file beside this one, so it imports cleanly into a
// strict TypeScript project. Keep in step with that file's props.
import type { CSSProperties, JSX } from "react";

export interface PixelCloudProps {
  cloudColor?: string;
  skyTopColor?: string;
  skyBottomColor?: string;
  speed?: number;
  count?: number;
  pixelSize?: number;
  className?: string;
  style?: CSSProperties;
}

export default function PixelCloud(props: PixelCloudProps): JSX.Element;
