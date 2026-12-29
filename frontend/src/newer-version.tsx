import { Button } from './components/ui/button';

/** Asks which text to keep when a record changed elsewhere while its editor holds unsaved text (#432). */
export function NewerVersion({
  what,
  onTake,
  onKeep,
}: {
  what: string;
  onTake: () => void;
  onKeep: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-md border p-3">
      <p role="alert" className="text-body-sm">
        This {what} was changed somewhere else. Saving is paused until you choose which text to
        keep.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onKeep}>
          Keep my text
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onTake}>
          Load the newer text
        </Button>
      </div>
    </div>
  );
}
