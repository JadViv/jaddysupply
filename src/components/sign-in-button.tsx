"use client"

import { useState } from "react"
import { LogInIcon } from "lucide-react"

import { signInWithJadlab } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"

export function SignInButton({ callbackURL }: { callbackURL: string }) {
  const [isPending, setIsPending] = useState(false)

  return (
    <Button
      className="w-full"
      disabled={isPending}
      onClick={() => {
        setIsPending(true)
        signInWithJadlab(callbackURL)
      }}
    >
      <LogInIcon />
      {isPending ? "Redirecting…" : "Sign in with Jadlab"}
    </Button>
  )
}
