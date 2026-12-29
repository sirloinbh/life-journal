import { type FormEvent, useId, useState } from 'react';

import { Label } from '../components/ui/label';
import { Notice } from '../components/ui/notice';
import { Textarea } from '../components/ui/textarea';
import {
  type Item,
  MAX_REVIEW_LENGTH,
  MAX_REVIEW_LINES,
  measureReview,
  reviewProblem,
} from '../items';
import { useFormChanges } from '../lib/form-changes';
import { useNotice } from '../lib/use-notice';
import { FormButtons } from './form-parts';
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
  const measured = measureReview(text);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
      <div className="flex flex-col gap-2">
        <Label htmlFor={id}>Review</Label>
        <Textarea
          id={id}
          name="review"
          rows={MAX_REVIEW_LINES}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            clear();
          }}
          aria-describedby={`${id}-size`}
        />
        <p id={`${id}-size`} className="text-caption text-muted-foreground">
          {measured.lines}/{MAX_REVIEW_LINES} lines · {measured.length}/{MAX_REVIEW_LENGTH}{' '}
          characters
        </p>
      </div>
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Save" />
    </form>
  );
}
