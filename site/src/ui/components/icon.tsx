import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  BookOpenTextIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpIcon,
  ChatTextIcon,
  CircleHalfIcon,
  CornersInIcon,
  CornersOutIcon,
  CubeIcon,
  DownloadSimpleIcon,
  EyedropperIcon,
  ImageIcon,
  ImagesIcon,
  MagnifyingGlassMinusIcon,
  PaintBrushIcon,
  PaletteIcon,
  PathIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  QuestionIcon,
  StopIcon,
  WarningIcon,
  DropIcon,
  XIcon,
} from '@phosphor-icons/react';

/* The icons of the interface, from the Phosphor library. Each name says what the icon stands for here. */
const ICONS = {
  brush: PaintBrushIcon,
  close: XIcon,
  down: CaretDownIcon,
  download: DownloadSimpleIcon,
  feedback: ChatTextIcon,
  finished: ImageIcon,
  fit: MagnifyingGlassMinusIcon,
  guides: PathIcon,
  help: QuestionIcon,
  left: CaretLeftIcon,
  lesson: BookOpenTextIcon,
  mix: EyedropperIcon,
  new: PlusIcon,
  paintings: ImagesIcon,
  palette: PaletteIcon,
  pause: PauseIcon,
  play: PlayIcon,
  redo: ArrowUUpRightIcon,
  reload: ArrowClockwiseIcon,
  reset: ArrowCounterClockwiseIcon,
  right: CaretRightIcon,
  solid: CubeIcon,
  stop: StopIcon,
  undo: ArrowUUpLeftIcon,
  up: CaretUpIcon,
  values: CircleHalfIcon,
  warning: WarningIcon,
  wash: DropIcon,
  zen: CornersOutIcon,
  zenOff: CornersInIcon,
};
export type IconName = keyof typeof ICONS;

/** Hidden from screen readers: the button or text beside it says what it means.
    @param filled the filled form, for a button that is on */
export function Icon({name, filled = false}: {name: IconName; filled?: boolean}) {
  const Shape = ICONS[name];
  return <Shape className="icon" weight={filled ? 'fill' : 'regular'} aria-hidden="true" />;
}
