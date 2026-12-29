import { type FormEvent, useId } from 'react';

import { Notice } from '../components/ui/notice';
import { type Category, type Item, ratingFields } from '../items';
import { useFormChanges } from '../lib/form-changes';
import { useNotice } from '../lib/use-notice';
import { ScoreField } from '../score-field';
import { FormButtons } from './form-parts';
import { SaveItem } from './types';

export function RatingForm({
  category,
  item,
  pending,
  save,
}: {
  category: Category;
  item: Item;
  pending: boolean;
  save: SaveItem;
}) {
  const id = useId();
  const { form } = useFormChanges();
  const { notice, error } = useNotice();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = ratingFields(category, new FormData(event.currentTarget));
    try {
      await save(item.id, fields, 'Saved the rating');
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
      <ScoreField id={`${id}-rating`} label="Overall rating" name="rating" value={item.rating} />
      {category.criteria.map(({ key, label }) => (
        <ScoreField
          key={key}
          id={`${id}-${key}`}
          label={label}
          name={`sub.${key}`}
          value={item.subRatings[key]}
        />
      ))}
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Save" />
    </form>
  );
}
