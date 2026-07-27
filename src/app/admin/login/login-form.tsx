"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "../actions";
import { Button } from "@/components/Button";
import { FormField, inputClasses } from "@/components/FormField";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}
      <FormField label="Password" name="password">
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClasses}
        />
      </FormField>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Memeriksa…" : "Masuk"}
      </Button>
    </form>
  );
}
