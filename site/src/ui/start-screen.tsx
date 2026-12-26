import {useState} from 'react';
import {CANVAS, LESSON_START, SIZES, STARTS, type Size, type SizeKey, type StartKey} from '../data/canvas.ts';
import {FREE} from '../data/lessons/index.ts';
import {PICKER_FROM} from '../data/paintings.ts';
import {TOOLS} from '../data/tools.ts';
import {cssColour, mix} from '../engine/index.ts';
import {LESSONS} from '../lessons/index.ts';
import {keysOf} from '../typed.ts';
import {Button} from './components/button.tsx';
import {Dialog} from './components/dialog.tsx';
import {Name} from './components/name.tsx';
import {Options} from './components/options.tsx';
import {useStudio} from './context.ts';

/** What the visitor chose to begin with. */
export interface Beginning {
  /** of the lesson, or of free painting */
  id: string;
  kind: StartKey;
  size: Size;
}

const inches = ({width, height}: Size) => `${width / CANVAS.inch} × ${height / CANVAS.inch} in`;
const LONGEST = Math.max(...keysOf(SIZES).flatMap(key => [SIZES[key].width, SIZES[key].height])),
  ICON = 40; // px, the longest side of the largest canvas in the list of sizes
const STROKE = TOOLS.two.width,
  STROKE_LENGTH = 260,
  MARGIN = 60;

/** The canvas and one brush stroke at the same scale. */
function ToScale({size: {width, height}, kind}: {size: Size; kind: StartKey}) {
  const left = (LONGEST - width) / 2,
    top = (LONGEST - height) / 2;
  return (
    <div className="scale">
      <svg viewBox={`0 0 ${LONGEST} ${LONGEST}`} aria-hidden="true">
        <rect x={left} y={top} width={width} height={height} fill={STARTS[kind].ground} stroke="var(--edge)" strokeWidth="2" />
        <rect
          x={left + MARGIN}
          y={top + height - MARGIN - STROKE_LENGTH}
          width={STROKE}
          height={STROKE_LENGTH}
          rx="6"
          fill={cssColour(mix({white: 1, pblue: 1}))}
        />
      </svg>
      <p className="note">The blue mark is a stroke of the {TOOLS.two.name} brush at the same scale.</p>
    </div>
  );
}

interface StartScreenProps {
  onBegin: (beginning: Beginning) => void;
  onPaintings: () => void;
  onClose: () => void;
}

/** What to paint, on which canvas. It opens on the first visit and from New canvas. */
export function StartScreen({onBegin, onPaintings, onClose}: StartScreenProps) {
  const {course, painting, keeper} = useStudio().studio,
    [isFirst] = useState(!painting.touched && !keeper.library.all.length), // a phone shows the name only here
    [id, setId] = useState(course.id),
    [chosenSize, setSize] = useState<SizeKey>('standard'),
    [chosenKind, setKind] = useState<StartKey>(LESSON_START);
  const isLesson = id !== FREE.id, // a lesson has one size and one surface
    size = isLesson ? 'standard' : chosenSize,
    kind = isLesson ? LESSON_START : chosenKind;
  return (
    <Dialog
      id="dnew"
      title={isFirst ? <Name /> : 'New canvas'}
      size="full"
      onClose={answer => {
        onClose();
        if (answer === 'begin') onBegin({id, kind, size: SIZES[size]});
        if (answer === 'paintings') onPaintings();
      }}
      actions={
        <>
          {keeper.library.all.length >= PICKER_FROM && <Button value="paintings">Open a saved painting</Button>}
          <Button value="begin" kind="primary">
            Start painting
          </Button>
        </>
      }
    >
      <div
        className="starting"
        onKeyDown={e => {
          if (e.key === 'Enter') e.preventDefault(); // it would press the first button at the bottom
        }}
      >
        {painting.touched && <p className="note">The current painting stays saved.</p>}
        <Options
          id="what"
          title="What to paint"
          value={id}
          onChange={setId}
          items={[
            ...LESSONS.map(l => ({
              value: l.id,
              label: l.name,
              note: `Lesson, ${l.steps.length} steps`,
              picture: <img src={l.image} alt="" />,
            })),
            {value: FREE.id, label: FREE.name, note: 'No steps', picture: <i className="blank" />},
          ]}
        />
        <Options
          id="size"
          title="Canvas size"
          value={size}
          onChange={setSize}
          disabled={isLesson}
          items={keysOf(SIZES).map(key => {
            const {width, height, label} = SIZES[key],
              scale = ICON / LONGEST;
            return {
              value: key,
              label,
              note: inches(SIZES[key]),
              picture: (
                <span className="shape">
                  <i style={{width: width * scale, height: height * scale}} />
                </span>
              ),
            };
          })}
        />
        <Options
          id="surface"
          title="Surface"
          value={kind}
          onChange={setKind}
          disabled={isLesson}
          rows
          items={keysOf(STARTS).map(key => {
            const {label, note, ground} = STARTS[key];
            return {value: key, label, note, picture: <i className="surface" style={{background: ground}} />};
          })}
        />
        {isLesson && (
          <p className="note" id="locked">
            Lessons use a canvas of {inches(CANVAS)} with {STARTS[LESSON_START].label.toLowerCase()}. For another size or surface, choose{' '}
            {FREE.name}.
          </p>
        )}
      </div>
      <ToScale size={SIZES[size]} kind={kind} />
    </Dialog>
  );
}
