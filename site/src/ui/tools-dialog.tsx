import {MOST_TOOLS, TOOL_GROUPS, TOOL_ORDER, TOOL_SETS, TOOLS, type ToolId} from '../data/tools.ts';
import {ToolIcon} from './components/tool-icon.tsx';
import {useStudio} from './context.ts';
import {SetsDialog, type NamedSet} from './sets-dialog.tsx';
import {factsOf} from './tool-facts.ts';

const WORDS = {
  title: 'Tools',
  set: 'set',
  item: ['tool', 'tools'],
  sets: 'Sets',
  all: 'All tools',
  own: 'Your sets',
  ready: 'Ready-made sets',
} as const;
const READY: NamedSet<ToolId>[] = TOOL_SETS.map(({tools, ...set}) => ({...set, items: tools}));

const strip = (tools: readonly ToolId[]) => (
  <span className="jar" aria-hidden="true">
    {TOOL_ORDER.filter(id => tools.includes(id)).map(id => (
      <ToolIcon key={id} id={id} />
    ))}
  </span>
);

/** Which tools are in the row. */
export function ToolsDialog({onClose}: {onClose: () => void}) {
  const {studio, stage} = useStudio(),
    {hand, savedToolSets} = studio;
  return (
    <SetsDialog
      id="dtools"
      words={WORDS}
      most={MOST_TOOLS}
      now={hand.chosen}
      ready={READY}
      store={{
        get list() {
          return savedToolSets.list.map(({name, tools}) => ({name, items: tools}));
        },
        save: ({name, items}) => savedToolSets.save({name, tools: items}),
        delete: name => savedToolSets.delete(name),
      }}
      strip={strip}
      intro={<>Choose a set, then change it in All tools if you want to. Up to {MOST_TOOLS} tools can be set out.</>}
      note="In a lesson, the tools of that lesson are always set out too. Tools that you put away keep their paint. Saved sets are kept in this browser."
      library={box =>
        TOOL_GROUPS.map(group => (
          <fieldset key={group.name} className="options rows stock">
            <legend>{group.name}</legend>
            {group.tools.map(id => (
              <label key={id}>
                <input type="checkbox" name={id} {...box(id)} />
                <ToolIcon id={id} />
                <span>
                  <b>{TOOLS[id].name}</b>
                  <small>{factsOf(TOOLS[id])}</small>
                </span>
              </label>
            ))}
          </fieldset>
        ))
      }
      onSetOut={tools => {
        studio.setOutTools(tools);
        stage.refresh();
      }}
      onClose={onClose}
    />
  );
}
