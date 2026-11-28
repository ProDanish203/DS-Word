"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { loginSchema, type LoginInput } from "@/schema/auth.schema";
import { Button } from "@/components/ui/button";
import { AuthDivider } from "@/features/auth/components/auth-divider";
import { AuthFormField } from "@/features/auth/components/auth-form-field";
import { SocialAuthButtons } from "@/features/auth/components/social-auth-buttons";
import { useLogin } from "@/features/auth/hooks/use-login";

export default function SignInPage() {
  const loginMutation = useLogin();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginInput) => {
    setApiError(null);
    loginMutation.mutate(values, {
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
          Sign in to your workspace
        </p>
      </div>
      <div className="mx-auto w-full max-w-sm">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="text-muted-foreground text-sm">
            Use your email or a connected provider.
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
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <div className="space-y-2">
            <AuthFormField
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              {...register("password")}
            />
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-primary text-sm font-medium hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          {apiError ? (
            <p className="text-destructive text-xs leading-tight" role="alert">
              {apiError}
            </p>
          ) : null}

          <Button
            type="submit"
            className="w-full"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="text-muted-foreground mt-8 text-center text-sm">
          New to DS-Word?{" "}
          <Link
            href="/sign-up"
            className="text-primary font-medium hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </>
  );
}
