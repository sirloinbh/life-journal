import { type FormEvent, useId, useState } from 'react';

import { Notice } from '../components/ui/notice';
import { type Item, measureReview, reviewProblem } from '../items';
import { useFormChanges } from '../lib/form-changes';
import { useNotice } from '../lib/use-notice';
import { FormButtons } from './form-parts';
import { ReviewField } from './review-field';
import { SaveItem } from './types';

export function ReviewForm({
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
  const { notice, error, clear } = useNotice();
  const [text, setText] = useState(item.review ?? '');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const measured = measureReview(text);
    const problem = reviewProblem(measured);
    if (problem) {
      error(problem);
      return;
    }
    try {
      await save(item.id, { review: measured.review || null }, 'Saved the review');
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
      <ReviewField
        id={id}
        label="Review"
        text={text}
        onText={(next) => {
          setText(next);
          clear();
        }}
      />
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Save" />
    </form>
  );
}
