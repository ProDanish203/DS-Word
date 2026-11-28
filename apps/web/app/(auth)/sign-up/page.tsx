"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { registerSchema, type RegisterInput } from "@/schema/auth.schema";
import { Button } from "@/components/ui/button";
import { AuthDivider } from "@/features/auth/components/auth-divider";
import { AuthFormField } from "@/features/auth/components/auth-form-field";
import { SocialAuthButtons } from "@/features/auth/components/social-auth-buttons";
import { useRegister } from "@/features/auth/hooks/use-register";

export default function SignUpPage() {
  const registerMutation = useRegister();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = (values: RegisterInput) => {
    setApiError(null);
    registerMutation.mutate(values, {
      onSuccess: (result) => {
        if (!result.success) {
          setApiError(result.error);
        }
      },
    });
  };

  return (
    <>
      <div className="mb-8 lg:hidden">
        <p className="text-lg font-semibold tracking-tight">DS-Word</p>
        <p className="text-muted-foreground mt-1 text-sm">
          Create your workspace account
        </p>
      </div>
      <div className="mx-auto w-full max-w-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Create account
          </h1>
          <p className="text-muted-foreground text-sm">
            Get started with email or Google. SSO is coming later.
          </p>
        </div>

        <div className="mt-8">
          <SocialAuthButtons />
          <AuthDivider />
        </div>

        <form
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <AuthFormField
            id="name"
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            error={errors.name?.message}
            {...register("name")}
          />
          <AuthFormField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <AuthFormField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            error={errors.password?.message}
            {...register("password")}
          />

          {apiError ? (
            <p className="text-destructive text-xs leading-tight" role="alert">
              {apiError}
            </p>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            disabled={registerMutation.isPending}
          >
            {registerMutation.isPending ? "Creating account…" : "Sign up"}
          </Button>
        </form>

        <p className="text-muted-foreground mt-8 text-center text-sm">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="text-primary font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </>
  );
}
