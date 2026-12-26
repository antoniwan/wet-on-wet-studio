/* Starts print.html: one lesson as a page to print. It loads nothing else of the studio. */
import {createRoot} from 'react-dom/client';
import {findLesson, LESSONS} from './lessons/index.ts';
import {PrintSheet} from './ui/print-sheet.tsx';

const lesson = findLesson(new URLSearchParams(location.search).get('lesson')) ?? LESSONS[0];
document.title = `${lesson.name} - Sky First Oil Painting`;
createRoot(document.getElementById('root')!).render(<PrintSheet lesson={lesson} />);
