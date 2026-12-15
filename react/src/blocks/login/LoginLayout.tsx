import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn.js";

type DemoCredentials = { username: string; password: string };

export type LoginLayoutProps = {
  // shown in the brand pane (desktop) and above the form (mobile)
  logo: ReactNode;
  // brand pane background, eg. a class with a background image
  brandClassName?: string;
  // shows a "Demo account" box under the form; no box when undefined
  demoCredentials?: DemoCredentials;
  className?: string;
  // the form, eg. <LoginForm />
  children: ReactNode;
};

// a two-pane login card: brand pane on the left (desktop only), form on the
// right. The parent decides where it sits (eg. centered on the page).
export function LoginLayout({
  logo,
  brandClassName,
  demoCredentials,
  className,
  children,
}: LoginLayoutProps) {
  return (
    <div
      className={cn(
        "grid w-full max-w-5xl md:grid-cols-2 min-h-160",
        "overflow-hidden rounded-2xl border border-line bg-lowered",
        "shadow-[0_8px_32px_rgba(0,0,0,0.25)]",
        className,
      )}
    >
      {/* left — brand pane, desktop only */}
      <div
        className={cn(
          "relative hidden bg-cover bg-center md:block",
          brandClassName,
        )}
      >
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative p-10 text-white">{logo}</div>
      </div>

      {/* right — form */}
      <div className="flex flex-col justify-center p-6 md:border-l md:border-line/20 md:p-10">
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
          <div className="md:hidden">{logo}</div>

          {children}

          {demoCredentials && <DemoCredentialsBox {...demoCredentials} />}
        </div>
      </div>
    </div>
  );
}

function DemoCredentialsBox({ username, password }: DemoCredentials) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-line bg-raised p-4">
      <span className="text-sm font-semibold">Demo account</span>
      <div className="flex flex-col gap-1 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-16 text-subtle">Username</span>
          <code className="rounded bg-raised px-2 py-0.5 text-xs">
            {username}
          </code>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-16 text-subtle">Password</span>
          <code className="rounded bg-raised px-2 py-0.5 text-xs">
            {password}
          </code>
        </div>
      </div>
    </div>
  );
}
