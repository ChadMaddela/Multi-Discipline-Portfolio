/**
 * TODO sentinel. Unknown content is stored as data, never as placeholder copy:
 *
 *   outcome: todo('deployment status, scale, measurable result')
 *
 * The UI renders nothing for a sentinel (see <Maybe>), schemas accept it only
 * where a field is declared `maybe(...)`, and `npm run todos` lists them all.
 */
export interface Todo {
  readonly __todo: true;
  readonly note: string;
}

export type Maybe<T> = T | Todo;

export function todo(note: string): Todo {
  return { __todo: true, note };
}

export function isTodo(value: unknown): value is Todo {
  return (
    typeof value === 'object' &&
    value !== null &&
    '__todo' in value &&
    value.__todo === true
  );
}

/**
 * The value when known, otherwise `undefined`. Typed over any union so it
 * also strips the schema's (structurally identical) todo output type.
 */
export function resolved<T>(value: T): Exclude<T, Todo> | undefined {
  return isTodo(value) ? undefined : (value as Exclude<T, Todo>);
}
