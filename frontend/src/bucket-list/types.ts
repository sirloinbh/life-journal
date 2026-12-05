export type SaveItem = (id: number | null, fields: object, done: string) => Promise<void>;

/** Tags and companions already used on any item, offered on the item form (#215). */
export type NameSuggestions = { tags: string[]; companions: string[] };
