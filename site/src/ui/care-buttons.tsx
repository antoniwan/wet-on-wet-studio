import {isCloth, isStick} from '../engine/index.ts';
import {Button} from './components/button.tsx';
import {useStudio} from './context.ts';

/** Wash and Reload. They are on the page twice, because the brush settings take the place of the brush summary on phones:
    css/bench.css shows one pair at a time.   @param ids only for the pair in the summary */
export function CareButtons({ids}: {ids?: boolean}) {
  const {studio} = useStudio(),
    {hand} = studio,
    tool = studio.inUse.brush.id;
  return (
    <>
      <Button
        id={ids ? 'wash' : undefined}
        kind="quiet"
        icon="wash"
        aria-description="Remove all paint from the brush"
        aria-keyshortcuts="W"
        disabled={isStick(tool) || isCloth(tool)}
        onClick={() => studio.wash()}
      >
        Wash
      </Button>
      <Button
        id={ids ? 're' : undefined}
        kind="quiet"
        icon="reload"
        aria-description="Load the same paint again"
        aria-keyshortcuts="R"
        disabled={!hand.canReload}
        onClick={() => hand.reload()}
      >
        Reload
      </Button>
    </>
  );
}
