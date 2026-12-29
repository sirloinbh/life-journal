import { useState } from 'react';

import { serviceToday } from '../lib/format';
import { ScoreField } from '../score-field';
import { Field } from './form-parts';
import { ReviewField } from './review-field';

/** What can be said about an item when it is marked done (#442): the date, and optionally a rating and a review. */
export function DoneFields({
  id,
  review,
  onReview,
}: {
  id: string;
  review: string;
  onReview: (text: string) => void;
}) {
  const [today] = useState(serviceToday);
  return (
    <>
      <Field
        id={`${id}-completed`}
        label="Completed date"
        name="completedDate"
        type="date"
        defaultValue={today}
      />
      <ScoreField
        id={`${id}-rating`}
        label="Overall rating (optional)"
        name="rating"
        value={null}
      />
      <ReviewField id={`${id}-review`} label="Review (optional)" text={review} onText={onReview} />
    </>
  );
}
