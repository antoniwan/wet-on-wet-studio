import {MOST_TOOLS, STARTER_TOOLS, TOOL_GROUPS, TOOL_ORDER, type ToolId} from '../data/tools.ts';

/** The tools of a choice that this version has, in the order of the row. The starter set if there are none. */
export function knownTools(tools: unknown): readonly ToolId[] {
  const known = Array.isArray(tools) ? TOOL_ORDER.filter(id => tools.includes(id)).slice(0, MOST_TOOLS) : [];
  return known.length ? known : STARTER_TOOLS;
}

/** The groups with only these tools. A group can be empty, and keeps its place and its key. */
export const groupsWith = (tools: ReadonlySet<ToolId>) =>
  TOOL_GROUPS.map(({name, tools: all}) => ({name, tools: all.filter(id => tools.has(id))}));
