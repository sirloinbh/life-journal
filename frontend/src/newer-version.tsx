import type { RefObject } from 'react';

import { Button } from './components/ui/button';

/**
 * Asks which text to keep when a record changed elsewhere while its editor holds unsaved text (#432). The alert region
 * stays in the page while closed, because one inserted together with its text is often not announced. After a choice
 * the buttons are gone, so the focus goes to the text field.
 */
export function NewerVersion({
  open,
  what,
  onTake,
  onKeep,
  returnFocusRef,
}: {
  open: boolean;
  what: string;
  onTake: () => void;
  onKeep: () => void;
  returnFocusRef: RefObject<HTMLElement | null>;
}) {
  const choose = (choice: () => void) => () => {
    choice();
    returnFocusRef.current?.focus();
  };
  return (
    <div className={open ? 'flex flex-col gap-2 rounded-md border p-3' : 'sr-only'}>
      <p role="alert" className="text-body-sm">
        {open
          ? `This ${what} was changed somewhere else. Saving is paused until you choose which text to keep.`
          : null}
      </p>
      {open ? (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={choose(onKeep)}>
            Keep my text
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={choose(onTake)}>
            Load the newer text
          </Button>
        </div>
      ) : null}
    </div>
  );
}
