/** Object.keys with the type of the keys. For objects whose type names every key they have. */
export const keysOf = <K extends string>(object: Partial<Record<K, unknown>>) => Object.keys(object) as K[];
