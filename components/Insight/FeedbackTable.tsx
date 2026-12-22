'use client';

import { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
} from 'lucide-react';
import { getResponsesBySectionId } from '@/actions/insight.action';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { LoadError } from './LoadError';
import { useAsyncData } from './use-async-data';

const PAGE_SIZE = 10;

type ResponseRow = Awaited<
  ReturnType<typeof getResponsesBySectionId>
>['responses'][number];

interface Field {
  id: string;
  label: string;
  answer: string;
  type?: string;
}

interface Submission {
  submissionId: string;
  createdAt: Date;
  fields: Field[];
}

export interface InsightSection {
  id: string;
  title: string;
  description: string | null;
  type: string;
}

interface FeedbackTableProps {
  section: InsightSection;
  from: Date;
  to: Date;
}

function groupBySubmission(responses: ResponseRow[]): Submission[] {
  const submissions = new Map<string, Submission>();

  responses.forEach((response) => {
    let submission = submissions.get(response.submissionId);
    if (!submission) {
      submission = {
        submissionId: response.submissionId,
        createdAt: response.createdAt,
        fields: [],
      };
      submissions.set(response.submissionId, submission);
    }
    submission.fields.push({
      id: response.id,
      label: response.formField?.label ?? 'Untitled field',
      answer: response.answer,
      type: response.formField?.type,
    });
  });

  return Array.from(submissions.values());
}

function toCsvCell(value: string) {
  const isNumber = /^[+-]?\d+(\.\d+)?$/.test(value);
  // A leading quote stops spreadsheets from running the answer as a formula.
  const safe = !isNumber && /^\s*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** First, last and the pages around the current one. 'gap' marks a skip. */
function getPageItems(current: number, total: number): (number | 'gap')[] {
  const pages = Array.from({ length: total }, (_, index) => index + 1);
  if (total <= 7) return pages;

  const items: (number | 'gap')[] = [];
  pages
    .filter(
      (page) => page === 1 || page === total || Math.abs(page - current) <= 1
    )
    .forEach((page, index, shown) => {
      if (index > 0 && page - shown[index - 1] > 1) items.push('gap');
      items.push(page);
    });
  return items;
}

function FieldValue({ field }: { field: Field }) {
  if (!field.answer) {
    return <span className='text-muted-foreground'>No answer</span>;
  }

  if (field.type === 'IMAGE') {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant='outline' size='sm'>
            <Eye aria-hidden='true' />
            View image
          </Button>
        </DialogTrigger>
        <DialogContent className='max-w-3xl' aria-describedby={undefined}>
          <DialogTitle className='pr-8'>{field.label}</DialogTitle>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={field.answer}
            alt={`Uploaded for ${field.label}`}
            className='max-h-[70vh] w-full rounded-lg object-contain'
          />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <span className='whitespace-pre-wrap [overflow-wrap:anywhere]'>
      {field.answer}
    </span>
  );
}

function TableSkeleton() {
  return (
    <div className='space-y-3' role='status'>
      <span className='sr-only'>Loading responses</span>
      <Skeleton className='h-9 w-full' />
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className='h-16 w-full' />
      ))}
    </div>
  );
}

/** Remount with a new key when the section or dates change, to reset the page. */
export default function FeedbackTable({
  section,
  from,
  to,
}: FeedbackTableProps) {
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);

  const { latest, loading, failed, retry } = useAsyncData(
    `${section.id}:${from.getTime()}:${to.getTime()}:${page}`,
    () => getResponsesBySectionId(section.id, from, to, page, PAGE_SIZE)
  );

  const totalPages = Math.max(1, latest?.totalPages ?? 1);
  const totalCount = latest?.totalCount ?? 0;
  const submissions = groupBySubmission(latest?.responses ?? []);

  // Responses can be deleted while someone is on the last page.
  useEffect(() => {
    if (latest && page > totalPages) setPage(totalPages);
  }, [latest, page, totalPages]);

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      let data = await getResponsesBySectionId(
        section.id,
        from,
        to,
        1,
        totalCount
      );
      // New responses may have arrived since the table loaded.
      if (data.totalCount > data.responses.length) {
        data = await getResponsesBySectionId(
          section.id,
          from,
          to,
          1,
          data.totalCount
        );
      }

      const rows = [
        [`Section: ${section.title}`],
        ['Submission ID', 'Field Label', 'Answer', 'Submitted At'],
        ...groupBySubmission(data.responses).flatMap((submission) =>
          submission.fields.map((field) => [
            submission.submissionId,
            field.label,
            field.answer,
            new Date(submission.createdAt).toLocaleString(),
          ])
        ),
      ];
      const csv = rows.map((row) => row.map(toCsvCell).join(',')).join('\r\n');

      // The byte order mark makes Excel read the file as UTF-8.
      const url = URL.createObjectURL(
        new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' })
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = `${section.title.replace(/[\s/\\:]+/g, '_')}-responses-${new Date().toISOString()}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading CSV:', error);
      toast({
        title: 'Could not download the CSV',
        description: 'Check your connection, then try again.',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card className='min-w-0'>
      <CardHeader className='flex-col gap-4 space-y-0 sm:flex-row sm:items-start sm:justify-between'>
        <div className='min-w-0 space-y-1.5'>
          <CardTitle>
            <h3>{section.title}</h3>
          </CardTitle>
          {section.description && (
            <CardDescription>{section.description}</CardDescription>
          )}
        </div>
        <Button
          variant='outline'
          className='shrink-0'
          onClick={handleDownload}
          disabled={isExporting || totalCount === 0}
        >
          {isExporting ? (
            <Loader2 className='animate-spin' aria-hidden='true' />
          ) : (
            <ArrowDownToLine aria-hidden='true' />
          )}
          {isExporting ? 'Preparing CSV' : 'Download CSV'}
        </Button>
      </CardHeader>
      <CardContent>
        {failed ? (
          <LoadError title='Could not load responses' onRetry={retry} />
        ) : !latest ? (
          <TableSkeleton />
        ) : submissions.length === 0 ? (
          <p className='py-14 text-center text-sm text-muted-foreground'>
            No responses in this date range
          </p>
        ) : (
          <>
            <div
              aria-busy={loading}
              className={cn(
                'transition-opacity duration-150',
                loading && 'opacity-60'
              )}
            >
              <Table className='min-w-[36rem]'>
                <TableHeader>
                  <TableRow className='hover:bg-transparent'>
                    <TableHead className='w-32'>Submission</TableHead>
                    <TableHead>Responses</TableHead>
                    <TableHead className='w-44'>Submitted</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.map((submission) => (
                    <TableRow
                      key={submission.submissionId}
                      className='align-top hover:bg-transparent'
                    >
                      <TableCell
                        className='py-3 align-top font-mono text-xs leading-5'
                        title={submission.submissionId}
                      >
                        <span aria-hidden='true'>
                          …{submission.submissionId.slice(-8)}
                        </span>
                        <span className='sr-only'>
                          {submission.submissionId}
                        </span>
                      </TableCell>
                      <TableCell className='py-3 align-top'>
                        <dl className='space-y-3'>
                          {submission.fields.map((field) => (
                            <div key={field.id} className='space-y-0.5'>
                              <dt className='text-muted-foreground'>
                                {field.label}
                              </dt>
                              <dd>
                                <FieldValue field={field} />
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </TableCell>
                      <TableCell className='py-3 align-top tabular-nums text-muted-foreground'>
                        {new Date(submission.createdAt).toLocaleString(
                          undefined,
                          { dateStyle: 'medium', timeStyle: 'short' }
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {totalPages > 1 && (
              <div className='mt-4 flex flex-col items-center justify-between gap-3 border-t pt-4 sm:flex-row'>
                <p
                  className='text-sm tabular-nums text-muted-foreground'
                  aria-live='polite'
                >
                  Page {page} of {totalPages}
                </p>
                <nav
                  aria-label={`${section.title} pages`}
                  className='flex flex-wrap items-center justify-center gap-1'
                >
                  <Button
                    variant='ghost'
                    size='icon'
                    aria-label='Previous page'
                    disabled={page <= 1}
                    onClick={() => setPage((n) => Math.max(1, n - 1))}
                  >
                    <ChevronLeft aria-hidden='true' />
                  </Button>
                  {getPageItems(page, totalPages).map((item, index) =>
                    item === 'gap' ? (
                      <span
                        key={`gap-${index}`}
                        aria-hidden='true'
                        className='w-5 text-center text-muted-foreground'
                      >
                        …
                      </span>
                    ) : (
                      <Button
                        key={item}
                        variant={item === page ? 'outline' : 'ghost'}
                        size='icon'
                        className='tabular-nums'
                        aria-label={`Page ${item}`}
                        aria-current={item === page ? 'page' : undefined}
                        onClick={() => setPage(item)}
                      >
                        {item}
                      </Button>
                    )
                  )}
                  <Button
                    variant='ghost'
                    size='icon'
                    aria-label='Next page'
                    disabled={page >= totalPages}
                    onClick={() => setPage((n) => Math.min(totalPages, n + 1))}
                  >
                    <ChevronRight aria-hidden='true' />
                  </Button>
                </nav>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
