import {useEffect, useRef, useState} from 'react';
import {CANVAS} from '../data/canvas.ts';
import type {PaintingRecord} from '../saves/library.ts';
import {useStudio} from './context.ts';

/** The picture of a painting. It is read only when it comes near the screen. */
export function PaintingPicture({record: {id, updated}}: {record: PaintingRecord}) {
  const {library} = useStudio().studio.keeper,
    image = useRef<HTMLImageElement>(null),
    [url, setUrl] = useState<string>();
  useEffect(() => {
    let wanted = true;
    const near = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        near.disconnect();
        library.picture(id).then(
          found => {
            if (wanted && found) setUrl(found);
          },
          () => {},
        );
      },
      {root: image.current!.closest('#paintings'), rootMargin: '400px'},
    );
    near.observe(image.current!);
    return () => {
      wanted = false;
      near.disconnect();
    };
  }, [library, id, updated]);
  return <img ref={image} data-picture={id} src={url} alt="" width={CANVAS.width} height={CANVAS.height} />;
}
