import { type FormEvent, useId, useState } from 'react';

import { Notice } from '../components/ui/notice';
import { doneFields, type Item } from '../items';
import { useFormChanges } from '../lib/form-changes';
import { useNotice } from '../lib/use-notice';
import { DoneFields } from './done-fields';
import { FormButtons } from './form-parts';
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
  const [review, setReview] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    try {
      await save(item.id, doneFields(values, review), `Marked ${item.title} as done`);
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
      <DoneFields id={id} review={review} onReview={setReview} />
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Mark as done" />
    </form>
  );
}
