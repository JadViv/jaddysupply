import { PackageIcon } from "lucide-react"

import { SignInButton } from "@/components/sign-in-button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackURL?: string }>
}) {
  const { callbackURL } = await searchParams

  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-6">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <PackageIcon className="size-5" />
          </div>
          <CardTitle className="text-lg">JaddySupply</CardTitle>
          <CardDescription>Sign in with your Jadlab account to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <SignInButton callbackURL={callbackURL || "/"} />
        </CardContent>
      </Card>
    </div>
  )
}
