import {useEffect, useState} from 'react';
import type {Studio} from '../studio/studio.ts';

/** Whether the picture of the finished step covers the canvas. It goes away when the paint, the step or a demo changes. */
export function useFinishedStep({course, painting, player, say}: Studio) {
  const [shown, setShown] = useState(false);
  const show = (on: boolean) => {
    setShown(on);
    say(on ? 'The finished step, painted by the demo. Tap the picture to close it.' : '');
  };

  useEffect(() => {
    if (!shown) return;
    const place = () => `${course.id} ${course.index}`,
      from = place();
    const stops = [
      course.subscribe(() => {
        if (place() !== from) setShown(false);
      }),
      player.subscribe(() => {
        if (player.playing) setShown(false);
      }),
      painting.subscribe(() => {
        setShown(false);
        say('');
      }),
    ];
    return () => stops.forEach(stop => stop());
  }, [shown, course, painting, player, say]);

  return {shown, show};
}
