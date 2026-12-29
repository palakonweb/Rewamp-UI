// Types for the .jsx file beside this one, so it imports cleanly into a
// strict TypeScript project. Keep in step with that file's props.
import type { CSSProperties, HTMLAttributes, JSX, ReactNode } from "react";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function Skeleton(props: SkeletonProps): JSX.Element;
export function GlowTextChipSkeleton(props: { className?: string }): JSX.Element;
export function FolderCardSkeleton(props: { className?: string }): JSX.Element;
export function CardSkeleton(props: { className?: string; style?: CSSProperties }): JSX.Element;
export default Skeleton;
