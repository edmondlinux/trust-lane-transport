import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/content/site";
import { LogoutButton } from "./LogoutButton";

/** Top bar of the admin pages. `name` is who is logged in. */
export function AdminHeader({ name }: { name: ReactNode }) {
  return (
    <header className="on-dark border-b border-white/15 bg-brand text-sm">
      <div className="shell flex h-[5.4375rem] items-center gap-6 md:gap-10">
        <Link href="/admin" aria-label={`${site.name} shipments`} className="min-w-0">
          <Logo white className="h-[2.625rem] max-w-full" />
        </Link>
        <nav aria-label="Admin" className="max-md:hidden">
          <ul className="flex gap-8">
            <li>
              <Link href="/admin" className="py-2 underline-offset-8 hover:underline">
                Shipments
              </Link>
            </li>
            <li>
              <Link href="/" className="py-2 underline-offset-8 hover:underline">
                Website
              </Link>
            </li>
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-6">
          <span className="max-md:hidden">{name}</span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
