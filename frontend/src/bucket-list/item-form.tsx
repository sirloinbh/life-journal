import { type FormEvent, useEffect, useId, useState } from 'react';

import { Checkbox } from '../components/ui/checkbox';
import { Label } from '../components/ui/label';
import { Notice } from '../components/ui/notice';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { ItemNamesField } from '../item-names-field';
import { type Category, doneFields, type Item, itemFields } from '../items';
import { useFormChanges } from '../lib/form-changes';
import { useNotice } from '../lib/use-notice';
import { DoneFields } from './done-fields';
import { Field, FormButtons } from './form-parts';
import { NameSuggestions, SaveItem } from './types';

export function ItemForm({
  category,
  item,
  pending,
  save,
  suggestions,
}: {
  category: Category;
  item: Item | null;
  pending: boolean;
  save: SaveItem;
  suggestions: NameSuggestions;
}) {
  const id = useId();
  const { form, check } = useFormChanges();
  const { notice, error } = useNotice();
  // #442: a new item can be one that is already done.
  const [done, setDone] = useState(false);
  const [review, setReview] = useState('');
  // The date, rating and review count as input only while they show.
  useEffect(() => check(), [check, done]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const fields = itemFields(category, values);
    try {
      if (item === null) {
        const finished = done ? doneFields(values, review) : {};
        await save(null, { category: category.key, ...fields, ...finished }, 'Saved');
      } else {
        const completedDate = values.get('completedDate') || null;
        const body = item.status === 'done' ? { ...fields, completedDate } : fields;
        await save(item.id, body, 'Saved');
      }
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
      <Field
        id={`${id}-title`}
        label="Title"
        name="title"
        defaultValue={item?.title}
        autoComplete="off"
      />
      {category.subtypes.length > 0 ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-subtype`}>Subtype</Label>
          <Select name="subtype" {...(item?.subtype ? { defaultValue: item.subtype } : {})}>
            <SelectTrigger id={`${id}-subtype`} className="w-full">
              <SelectValue placeholder="Choose one" />
            </SelectTrigger>
            <SelectContent>
              {category.subtypes.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
      {item === null ? (
        <>
          <div className="flex items-center gap-2">
            <Checkbox
              id={`${id}-done`}
              checked={done}
              onCheckedChange={(checked) => setDone(checked === true)}
            />
            <Label htmlFor={`${id}-done`}>Already done</Label>
          </div>
          {/* Hidden, not removed, so a typed review is still there when the box is ticked again. */}
          <fieldset
            aria-label="Already done"
            hidden={!done}
            disabled={!done}
            className="flex min-w-0 flex-col gap-4"
          >
            <DoneFields id={id} review={review} onReview={setReview} />
          </fieldset>
        </>
      ) : null}
      {category.fields.map(({ key, label, numeric }) => (
        <Field
          key={key}
          id={`${id}-${key}`}
          label={`${label} (optional)`}
          name={`details.${key}`}
          defaultValue={item?.details[key]}
          inputMode={numeric ? 'numeric' : undefined}
          autoComplete="off"
        />
      ))}
      <Field
        id={`${id}-cost`}
        label="Cost (KRW, optional)"
        name="costKrw"
        defaultValue={item?.costKrw ?? undefined}
        inputMode="numeric"
        autoComplete="off"
      />
      <Field
        id={`${id}-planned`}
        label="Planned date (optional)"
        name="plannedDate"
        type="date"
        defaultValue={item?.plannedDate ?? undefined}
      />
      <Field
        id={`${id}-link`}
        label={`${category.linkLabel} (optional)`}
        name="link"
        defaultValue={item?.link ?? undefined}
        inputMode="url"
        autoComplete="off"
      />
      <ItemNamesField
        id={`${id}-tags`}
        label="Tags (optional)"
        name="tags"
        noun="tag"
        initial={item?.tags ?? []}
        suggestions={suggestions.tags}
        onNamesChange={check}
      />
      <ItemNamesField
        id={`${id}-companions`}
        label="Companions (optional)"
        name="companions"
        noun="companion"
        initial={item?.companions ?? []}
        suggestions={suggestions.companions}
        onNamesChange={check}
      />
      {item?.status === 'done' ? (
        <Field
          id={`${id}-completed`}
          label="Completed date"
          name="completedDate"
          type="date"
          defaultValue={item.completedDate ?? undefined}
        />
      ) : null}
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Save" />
    </form>
  );
}
