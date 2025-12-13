'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { AlertCircle } from 'lucide-react'

interface ValidationRule {
  validate: (value: any) => boolean
  message: string
}

interface FormFieldProps {
  label: string
  error?: string
  required?: boolean
  children: React.ReactNode
  hint?: string
}

interface ValidatedInputProps {
  value: string
  onChange: (value: string) => void
  rules?: ValidationRule[]
  onBlur?: () => void
  placeholder?: string
  type?: string
  disabled?: boolean
  className?: string
}

export function FormField({ label, error, required, children, hint }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <label className={cn(
        'block text-sm font-medium',
        required && "after:content-['*'] after:ml-1 after:text-red-500"
      )}>
        {label}
      </label>
      {children}
      {hint && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  )
}

export function ValidatedInput({
  value,
  onChange,
  rules = [],
  onBlur,
  placeholder,
  type = 'text',
  disabled = false,
  className
}: ValidatedInputProps) {
  const [error, setError] = useState<string>()
  const [touched, setTouched] = useState(false)

  const validate = (val: string): string | undefined => {
    for (const rule of rules) {
      if (!rule.validate(val)) {
        return rule.message
      }
    }
    return undefined
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    onChange(newValue)

    if (touched) {
      const validationError = validate(newValue)
      setError(validationError)
    }
  }

  const handleBlur = () => {
    setTouched(true)
    const validationError = validate(value)
    setError(validationError)
    onBlur?.()
  }

  return (
    <input
      type={type}
      value={value}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
      disabled={disabled}
      className={cn(
        'w-full px-3 py-2 border rounded-md transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
        error
          ? 'border-destructive'
          : touched
          ? 'border-green-500'
          : 'border-input',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    />
  )
}

export function useFormValidation<T extends Record<string, any>>(
  initialValues: T
) {
  const [values, setValues] = useState<T>(initialValues)
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({})

  const setValue = <K extends keyof T>(field: K, value: T[K]) => {
    setValues(prev => ({ ...prev, [field]: value }))
  }

  const setError = <K extends keyof T>(field: K, error: string | undefined) => {
    setErrors(prev => ({ ...prev, [field]: error }))
  }

  const setTouchedField = <K extends keyof T>(field: K, isTouched: boolean = true) => {
    setTouched(prev => ({ ...prev, [field]: isTouched }))
  }

  const validateField = <K extends keyof T>(
    field: K,
    rules: ValidationRule[]
  ): boolean => {
    const value = values[field]
    for (const rule of rules) {
      if (!rule.validate(value)) {
        setError(field, rule.message)
        return false
      }
    }
    setError(field, undefined)
    return true
  }

  const validateAll = (
    validationRules: Partial<Record<keyof T, ValidationRule[]>>
  ): boolean => {
    let isValid = true

    for (const [field, rules] of Object.entries(validationRules)) {
      if (rules && validateField(field as keyof T, rules)) {
        // Field is valid
      } else {
        isValid = false
      }
    }

    return isValid
  }

  const reset = () => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
  }

  const isFormValid = Object.keys(errors).length === 0

  return {
    values,
    errors,
    touched,
    setValue,
    setError,
    setTouchedField,
    validateField,
    validateAll,
    reset,
    isFormValid,
  }
}