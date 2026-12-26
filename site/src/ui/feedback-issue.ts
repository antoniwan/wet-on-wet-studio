import {CANVAS} from '../data/canvas.ts';
import {FEEDBACK_KINDS, ISSUES, TITLE_LENGTH, type FeedbackKind} from '../data/feedback.ts';
import {TOOLS} from '../data/tools.ts';
import {VERSION} from '../data/version.ts';
import type {Studio} from '../studio/studio.ts';

/** What the visitor has written so far. */
export interface Feedback {
  kind: FeedbackKind;
  text: string;
  /** Add the technical details? */
  details: boolean;
}

/** What helps to repeat a problem: nothing about the visitor, only the version, the browser and what is open in the studio. */
export function technicalDetails({course, hand, painting, palette}: Studio): string[] {
  const {width, height} = painting.surface,
    {lesson} = course;
  return [
    `Version: ${VERSION}`,
    `Painting: ${course.name}${lesson ? `, step ${course.index + 1} of ${lesson.steps.length}` : ''}`,
    `Canvas: ${width / CANVAS.inch} × ${height / CANVAS.inch} in`,
    `Tool: ${TOOLS[hand.tool].name}`,
    `Palette: ${palette.surface.solid && palette.surface.board ? '3D' : 'flat'}`,
    `Window: ${innerWidth} × ${innerHeight} px, ${devicePixelRatio} pixels per px`,
    `Browser: ${navigator.userAgent}`,
  ];
}

/** The address of a new issue on GitHub with the title and text filled in. */
export function issueAddress(kind: FeedbackKind, text: string, details: string[]) {
  const written = text.trim(),
    letters = [...written.split('\n')[0].trim()], // whole characters: half of one cannot be put in an address
    start = letters.length > TITLE_LENGTH ? `${letters.slice(0, TITLE_LENGTH).join('').trim()}…` : letters.join(''),
    body = details.length ? `${written}\n\n---\n${details.map(d => `- ${d}`).join('\n')}` : written;
  return `${ISSUES}/new?${new URLSearchParams({title: `${FEEDBACK_KINDS[kind].label}: ${start}`, body})}`;
}
