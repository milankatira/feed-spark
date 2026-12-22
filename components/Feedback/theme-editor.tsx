'use client';

import { useEffect, useId, useState } from 'react';
import { Check, Loader2, Pipette } from 'lucide-react';
import { HexColorPicker } from 'react-colorful';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { getLuminance, getReadableTextColor } from '@/lib/color';
import { cn } from '@/lib/utils';

export interface ThemeData {
  primaryColor: string;
  secondaryColor: string;
  borderRadius: string;
}

const COLORS = [
  { name: 'Blue', value: '#2563EB' },
  { name: 'Teal', value: '#0F766E' },
  { name: 'Green', value: '#15803D' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Red', value: '#DC2626' },
  { name: 'Pink', value: '#DB2777' },
  { name: 'Black', value: '#18181B' },
];

const CORNERS = [
  { name: 'Sharp', value: '4px' },
  { name: 'Soft', value: '8px' },
  { name: 'Round', value: '12px' },
  { name: 'Extra round', value: '16px' },
];

const HEX_COLOR = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const isSame = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

const SWATCH =
  'relative flex size-10 items-center justify-center rounded-full transition-transform duration-150 ease-out-strong hover:scale-110 active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card';

function CustomColor({
  label,
  value,
  active,
  onChange,
}: {
  label: string;
  value: string;
  active: boolean;
  onChange: (color: string) => void;
}) {
  const id = useId();
  // Holds half-typed codes. Only complete ones reach the theme.
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const valid = HEX_COLOR.test(text);

  return (
    <Popover onOpenChange={() => setText(value)}>
      <PopoverTrigger asChild>
        <button
          type='button'
          aria-label={`Custom ${label.toLowerCase()}${active ? `, ${value}` : ''}`}
          title='Custom color'
          className={cn(
            SWATCH,
            active
              ? 'border border-foreground/20'
              : 'border border-dashed border-foreground/40 text-muted-foreground hover:text-foreground'
          )}
          style={
            active
              ? { backgroundColor: value, color: getReadableTextColor(value) }
              : undefined
          }
        >
          {active ? (
            <Check className='size-4' strokeWidth={3} aria-hidden='true' />
          ) : (
            <Pipette className='size-4' aria-hidden='true' />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align='start' className='w-60 space-y-4 rounded-2xl'>
        <HexColorPicker
          color={value}
          onChange={onChange}
          style={{ width: '100%', height: 150 }}
        />
        <div className='space-y-2'>
          <Label htmlFor={id}>Hex code</Label>
          <Input
            id={id}
            value={text}
            maxLength={7}
            spellCheck={false}
            aria-invalid={!valid}
            aria-describedby={valid ? undefined : `${id}-error`}
            className='font-mono'
            onChange={({ target }) => {
              const next = target.value.startsWith('#')
                ? target.value
                : `#${target.value}`;
              setText(next);
              if (HEX_COLOR.test(next)) onChange(next);
            }}
          />
          {!valid && (
            <p
              id={`${id}-error`}
              className='text-sm text-destructive dark:text-red-400'
            >
              Use a code such as #2563EB.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ColorSetting({
  label,
  hint,
  warning,
  value,
  onChange,
  className,
}: {
  className?: string;
  label: string;
  hint: string;
  warning?: string;
  value: string;
  onChange: (color: string) => void;
}) {
  const isPreset = COLORS.some((color) => isSame(color.value, value));

  return (
    <div
      role='group'
      aria-label={label}
      className={cn('p-5 sm:p-6', className)}
    >
      <div className='flex items-baseline justify-between gap-4'>
        <h3 className='font-medium'>{label}</h3>
        <span className='font-mono text-xs uppercase text-muted-foreground'>
          {value}
        </span>
      </div>
      <p className='mt-1 text-pretty text-sm text-muted-foreground'>{hint}</p>
      <div className='mt-4 flex flex-wrap gap-2.5'>
        {COLORS.map((color) => {
          const selected = isSame(color.value, value);
          return (
            <button
              key={color.value}
              type='button'
              aria-label={color.name}
              aria-pressed={selected}
              title={color.name}
              onClick={() => onChange(color.value)}
              className={cn(SWATCH, 'border border-foreground/25')}
              style={{
                backgroundColor: color.value,
                color: getReadableTextColor(color.value),
              }}
            >
              <Check
                aria-hidden='true'
                strokeWidth={3}
                className={cn(
                  'size-4 transition-[opacity,transform,translate,scale,rotate] duration-200 ease-out-strong',
                  !selected && 'scale-50 opacity-0'
                )}
              />
            </button>
          );
        })}
        <CustomColor
          label={label}
          value={value}
          active={!isPreset}
          onChange={onChange}
        />
      </div>
      {warning && (
        <p role='status' className='mt-3 text-sm text-spark'>
          {warning}
        </p>
      )}
    </div>
  );
}

export function ThemeEditor({
  theme,
  changed,
  saving,
  onPrimaryChange,
  onSecondaryChange,
  onRadiusChange,
  onDiscard,
  onSave,
}: {
  theme: ThemeData;
  changed: boolean;
  saving: boolean;
  onPrimaryChange: (color: string) => void;
  onSecondaryChange: (color: string) => void;
  onRadiusChange: (radius: string) => void;
  onDiscard: () => void;
  onSave: () => void;
}) {
  return (
    <Card className='divide-y overflow-hidden'>
      {/* The full preview sits beside this on wide screens. */}
      <div
        aria-hidden='true'
        className='paper bg-muted p-5 text-foreground lg:hidden'
      >
        <div
          className='mx-auto max-w-xs border bg-card p-4 shadow-lg shadow-black/10 transition-[border-radius] duration-300 ease-out-strong'
          style={{ borderRadius: theme.borderRadius }}
        >
          <div className='flex items-center gap-3'>
            <span
              className='size-6 rounded-full border border-foreground/10 transition-colors'
              style={{ backgroundColor: theme.secondaryColor }}
            />
            <span className='h-2 w-28 rounded-full bg-foreground/15' />
          </div>
          <p
            className='mt-4 rounded-md border border-black/10 py-2 text-center text-sm font-medium transition-colors'
            style={{
              backgroundColor: theme.primaryColor,
              color: getReadableTextColor(theme.primaryColor),
            }}
          >
            Submit
          </p>
        </div>
      </div>

      <ColorSetting
        className='lg:border-t-0!'
        label='Button color'
        hint='Fills the Submit button on every form.'
        value={theme.primaryColor}
        onChange={onPrimaryChange}
      />
      <ColorSetting
        label='Icon color'
        hint='Tints an icon when someone points at it in the menu.'
        warning={
          getLuminance(theme.secondaryColor) > 0.6
            ? 'This is hard to see on the white form. Try a darker color.'
            : undefined
        }
        value={theme.secondaryColor}
        onChange={onSecondaryChange}
      />

      <fieldset className='p-5 sm:p-6'>
        <legend className='float-left w-full font-medium'>Corners</legend>
        <p className='clear-both pt-1 text-sm text-muted-foreground'>
          How rounded the form is.
        </p>
        <div className='mt-4 grid grid-cols-4 gap-2 sm:gap-3'>
          {CORNERS.map(({ name, value }) => (
            <label key={value} className='group cursor-pointer text-center'>
              <input
                type='radio'
                name='corners'
                value={value}
                checked={theme.borderRadius === value}
                onChange={() => onRadiusChange(value)}
                className='peer sr-only'
              />
              <span
                aria-hidden='true'
                className='flex h-16 items-end justify-end overflow-hidden rounded-xl border bg-muted/50 transition-[border-color,box-shadow] duration-150 group-hover:border-foreground/30 peer-checked:border-brand peer-checked:shadow-[0_0_0_1px_hsl(var(--brand))] peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-card'
              >
                {/* One corner, enlarged so the difference is easy to see. */}
                <span
                  className='h-10 w-3/5 border-l-2 border-t-2 border-foreground/60 bg-card group-has-checked:border-brand'
                  style={{ borderTopLeftRadius: `calc(${value} * 1.6)` }}
                />
              </span>
              <span className='mt-2 block text-xs font-medium text-muted-foreground group-has-checked:text-foreground sm:text-sm'>
                {name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className='flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6'>
        <p role='status' className='text-sm text-muted-foreground'>
          {changed ? 'You have unsaved changes' : 'Theme is up to date'}
        </p>
        <div className='flex gap-2'>
          {changed && (
            <Button variant='ghost' disabled={saving} onClick={onDiscard}>
              Discard
            </Button>
          )}
          <Button disabled={saving || !changed} onClick={onSave}>
            {saving && <Loader2 className='animate-spin' aria-hidden='true' />}
            {saving ? 'Saving...' : 'Save theme'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
