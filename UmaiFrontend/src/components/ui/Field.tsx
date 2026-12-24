import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { useLanguage } from '../../i18n/useLanguage'

interface FieldShellProps {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: ReactNode
}

/** Label, control and the hint or error underneath it. */
export function FieldShell({ id, label, required, hint, error, children }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-bark-600">
        {label}
        {required && <RequiredMark />}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-berry-700">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-bark-500">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function RequiredMark() {
  const { t } = useLanguage()
  return <span className="ml-1.5 text-xs text-berry-700">{t.submitPage.required}</span>
}

interface TextFieldProps extends Omit<ComponentPropsWithoutRef<'input'>, 'id' | 'onChange'> {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
  error?: string
  /** Shows the "required" mark; off where every field is required anyway (login). */
  markRequired?: boolean
}

export function TextField({ id, label, onChange, hint, error, markRequired = false, ...rest }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} required={markRequired} hint={hint} error={error}>
      <input
        id={id}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className="field"
        {...rest}
      />
    </FieldShell>
  )
}
