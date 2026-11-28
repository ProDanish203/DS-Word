"use client";

import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type AuthFormFieldProps = {
  id: string;
  label: string;
  error?: string;
  /** Shows a * on the label and sets the native required attribute */
  required?: boolean;
} & ComponentProps<typeof Input>;

export function AuthFormField({
  id,
  label,
  error,
  required = true,
  className,
  ...inputProps
}: AuthFormFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="gap-0">
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        ) : null}
      </Label>
      <Input
        id={id}
        aria-invalid={!!error}
        aria-required={required}
        required={required}
        className={cn(className)}
        {...inputProps}
      />
      {error ? (
        <p className="text-destructive text-xs leading-tight" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
