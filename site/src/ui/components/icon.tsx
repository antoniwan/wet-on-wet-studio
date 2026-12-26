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
  CircleHalfIcon,
  CornersInIcon,
  CornersOutIcon,
  DownloadSimpleIcon,
  EyedropperIcon,
  ImageIcon,
  ImagesIcon,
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
  finished: ImageIcon,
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
    @param solid the filled form, for a button that is on */
export function Icon({name, solid = false}: {name: IconName; solid?: boolean}) {
  const Shape = ICONS[name];
  return <Shape className="icon" weight={solid ? 'fill' : 'regular'} aria-hidden="true" />;
}
