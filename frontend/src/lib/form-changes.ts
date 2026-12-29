import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';

// #444: which forms inside a dialog hold typed input. The forms keep their input themselves, so each one reports only
// whether it differs from what it opened with, and the dialog asks before it closes over a changed form.

type Report = (form: string, changed: boolean) => void;

export const FormChangesContext = createContext<Report>(() => undefined);

/** For the dialog: `changed` is true while any form inside differs. Pass `report` to `FormChangesContext`. */
export function useChangedForms(): { changed: boolean; report: Report } {
  const [forms, setForms] = useState<ReadonlySet<string>>(new Set());
  const report = useCallback<Report>((form, changed) => {
    setForms((current) => {
      if (current.has(form) === changed) return current;
      const next = new Set(current);
      if (changed) next.add(form);
      else next.delete(form);
      return next;
    });
  }, []);
  return { changed: forms.size > 0, report };
}

const isSelect = (target: unknown): target is HTMLSelectElement =>
  target instanceof HTMLSelectElement;

/**
 * The form's values as one text. Selects are left out: Radix fills its hidden native select only after the form
 * mounted, so its first value is not known here.
 */
function valuesOf(form: HTMLFormElement) {
  const selects = new Set([...form.elements].filter(isSelect).map(({ name }) => name));
  return JSON.stringify([...new FormData(form)].filter(([name]) => !selects.has(name)));
}

/**
 * For a form: spread `form` on the `<form>`. Text typed and taken back counts as unchanged; a changed select always
 * counts as a change. Call `check` after a change that sends no change event.
 */
export function useFormChanges() {
  const report = useContext(FormChangesContext);
  const id = useId();
  const ref = useRef<HTMLFormElement>(null);
  const first = useRef<string | null>(null);
  const selected = useRef(false);

  useEffect(() => {
    first.current = ref.current && valuesOf(ref.current);
    return () => report(id, false);
  }, [id, report]);

  const check = useCallback(() => {
    if (!ref.current || first.current === null) return;
    report(id, selected.current || valuesOf(ref.current) !== first.current);
  }, [id, report]);

  const onChange = useCallback(
    (event: { target: EventTarget | null }) => {
      if (isSelect(event.target)) selected.current = true;
      check();
    },
    [check],
  );

  return { form: { ref, onChange }, check };
}
