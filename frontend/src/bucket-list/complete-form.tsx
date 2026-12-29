import { type FormEvent, useId, useState } from 'react';

import { Notice } from '../components/ui/notice';
import type { Item } from '../items';
import { useFormChanges } from '../lib/form-changes';
import { serviceToday } from '../lib/format';
import { useNotice } from '../lib/use-notice';
import { Field, FormButtons } from './form-parts';
import { SaveItem } from './types';

export function CompleteForm({
  item,
  pending,
  save,
}: {
  item: Item;
  pending: boolean;
  save: SaveItem;
}) {
  const id = useId();
  const { form } = useFormChanges();
  const { notice, error } = useNotice();
  const [today] = useState(serviceToday);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const completedDate = new FormData(event.currentTarget).get('completedDate') || null;
    try {
      await save(item.id, { status: 'done', completedDate }, `Marked ${item.title} as done`);
    } catch (cause) {
      error(cause);
    }
  };

  return (
    <form
      {...form}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => void submit(event)}
    >
      <Field id={id} label="Completed date" name="completedDate" type="date" defaultValue={today} />
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Mark as done" />
    </form>
  );
}
