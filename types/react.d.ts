import type { ElementType, ForwardRefExoticComponent, HTMLAttributes, ReactNode, RefAttributes, RefObject } from 'react';
import type { Annotation, PenOptions } from './index';

export interface PenProps extends PenOptions, Omit<HTMLAttributes<HTMLElement>, 'color'> {
  /** The element to render. The default is a span. */
  as?: ElementType;
  /** Control the mark yourself: true draws it and false erases it. */
  show?: boolean;
  children?: ReactNode;
}

export interface PenHandle {
  readonly annotation: Annotation | null;
  readonly element: HTMLElement | null;
  show(): Promise<Annotation> | null;
  hide(): Promise<Annotation> | null;
  replay(): Promise<Annotation> | null;
}

/** <Pen mark="circle" pen="marker" color="red">this</Pen> */
export const Pen: ForwardRefExoticComponent<PenProps & RefAttributes<PenHandle>>;

/** const [ref, annotation] = usePen('underline brush blue') */
export function usePen<T extends Element = HTMLElement>(
  options?: PenOptions | string,
): [RefObject<T>, RefObject<Annotation | null>];
