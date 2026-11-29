import { useQueryClient } from '@tanstack/react-query';
import { useId, useRef, useState } from 'react';

import { download } from './backup-download';
import { Button } from './components/ui/button';
import { Label } from './components/ui/label';
import { Notice } from './components/ui/notice';
import { DownloadIcon, UploadIcon } from './lib/icons';
import { errorText, useNotice } from './lib/use-notice';

// Bucket list › Excel (#263): download the list or an empty template, and import a filled file.
// The layout of the file is in docs/excel-format.md.

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MAX_IMPORT_BYTES = 5 * 1024 * 1024; // The server's limit.

type Problem = { sheet: string; row: number; message: string };
type Imported = { added: number; skipped: number };

class ImportRefused extends Error {
  readonly problems: Problem[];
  constructor(message: string, problems: Problem[]) {
    super(message);
    this.problems = problems;
  }
}

async function uploadWorkbook(file: File): Promise<Imported> {
  let response: Response;
  try {
    response = await fetch('/api/items/import', {
      method: 'POST',
      headers: { 'content-type': XLSX_TYPE },
      body: file,
      credentials: 'same-origin',
    });
  } catch {
    throw new Error('Cannot reach the server');
  }
  const body = (await response.json().catch(() => null)) as {
    error?: unknown;
    errors?: unknown;
    added?: unknown;
    skipped?: unknown;
  } | null;
  if (!response.ok) {
    const problems = Array.isArray(body?.errors) ? (body.errors as Problem[]) : [];
    const message =
      typeof body?.error === 'string' && body.error
        ? body.error
        : `The import failed (HTTP ${response.status})`;
    throw new ImportRefused(message, problems);
  }
  if (typeof body?.added !== 'number' || typeof body.skipped !== 'number') {
    throw new Error('The server sent an unreadable answer');
  }
  return { added: body.added, skipped: body.skipped };
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export function ItemsExcel() {
  const id = useId();
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const { notice, status, error, clear } = useNotice();
  const [busy, setBusy] = useState<'export' | 'template' | 'import' | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);

  const start = async (kind: 'export' | 'template') => {
    if (busy) return;
    setBusy(kind);
    clear();
    setProblems([]);
    try {
      const name =
        kind === 'export'
          ? await download('/api/items/export.xlsx', 'life-journal-items.xlsx')
          : await download('/api/items/template.xlsx', 'life-journal-items-template.xlsx');
      status(`Downloaded ${name}`);
    } catch (cause) {
      error(errorText(cause));
    } finally {
      setBusy(null);
    }
  };

  const importFile = async (file: File | undefined) => {
    if (!file || busy) return;
    clear();
    setProblems([]);
    if (file.size > MAX_IMPORT_BYTES) {
      error('The file is larger than 5 MB');
      return;
    }
    setBusy('import');
    try {
      const { added, skipped } = await uploadWorkbook(file);
      status(
        `Imported ${plural(added, 'item', 'items')} from ${file.name}` +
          (skipped > 0
            ? `; skipped ${plural(skipped, 'row', 'rows')} that are already in the list.`
            : '.'),
      );
      // Every list now shows the imported items.
      await queryClient.invalidateQueries();
    } catch (cause) {
      if (cause instanceof ImportRefused && cause.problems.length > 0) {
        // The list below names each row, so the message only says what happened.
        error('Nothing was imported. Fix these rows and import the file again.');
        setProblems(cause.problems);
      } else {
        error(errorText(cause));
      }
    } finally {
      setBusy(null);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <section aria-label="Excel" className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-disabled={busy !== null || undefined}
          onClick={() => void start('export')}
        >
          <DownloadIcon aria-hidden />
          Export Excel
        </Button>
        <Button
          variant="outline"
          size="sm"
          aria-disabled={busy !== null || undefined}
          onClick={() => void start('template')}
        >
          <DownloadIcon aria-hidden />
          Template
        </Button>
        <Button
          variant="outline"
          size="sm"
          aria-disabled={busy !== null || undefined}
          onClick={() => {
            if (!busy) input.current?.click();
          }}
        >
          <UploadIcon aria-hidden />
          {busy === 'import' ? 'Importing…' : 'Import Excel'}
        </Button>
        <Label htmlFor={id} className="sr-only">
          Excel file to import
        </Label>
        <input
          id={id}
          ref={input}
          type="file"
          accept=".xlsx"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => void importFile(event.target.files?.[0])}
        />
      </div>
      <Notice notice={notice} className="wrap-anywhere" />
      {problems.length > 0 ? (
        <ul aria-label="Rows to fix" className="list-disc pl-5 text-body-sm wrap-anywhere">
          {problems.map(({ sheet, row, message }) => (
            <li key={`${sheet}-${row}-${message}`}>
              {sheet}, row {row}: {message}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
