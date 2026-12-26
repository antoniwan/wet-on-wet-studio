import type {View} from './app.tsx';
import {Button} from './components/button.tsx';
import type {IconName} from './components/icon.tsx';

const VIEWS: [view: View, icon: IconName, name: string][] = [
  ['lesson', 'lesson', 'Lesson'],
  ['brush', 'brush', 'Brush'],
  ['palette', 'palette', 'Palette'],
];

/** On a compact screen: which of the three is below the canvas. */
export const Views = ({view, onView}: {view: View; onView: (view: View) => void}) => (
  <nav id="views" aria-label="Views">
    {VIEWS.map(([name, icon, label]) => (
      <Button key={name} kind="quiet" icon={icon} data-view={name} on={name === view} onClick={() => onView(name)}>
        {label}
      </Button>
    ))}
  </nav>
);
