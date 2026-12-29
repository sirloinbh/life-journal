import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { MAX_REVIEW_LENGTH, MAX_REVIEW_LINES, measureReview } from '../items';

/** The review text with its line and character count. The form keeps the text and checks it on submit. */
export function ReviewField({
  id,
  label,
  text,
  onText,
}: {
  id: string;
  label: string;
  text: string;
  onText: (text: string) => void;
}) {
  const measured = measureReview(text);
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        name="review"
        rows={MAX_REVIEW_LINES}
        value={text}
        onChange={(event) => onText(event.target.value)}
        aria-describedby={`${id}-size`}
      />
      <p id={`${id}-size`} className="text-caption text-muted-foreground">
        {measured.lines}/{MAX_REVIEW_LINES} lines · {measured.length}/{MAX_REVIEW_LENGTH} characters
      </p>
    </div>
  );
}
