import { CalendarRange, Columns3, List, Table2 } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "./blueprint";

const PRODUCT_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#product", label: "Product" },
  { href: "#workflow", label: "Workflow" },
];

const ACCOUNT_LINKS = [
  { href: "/login", label: "Log in" },
  { href: "/signup", label: "Create account" },
  { href: "/home", label: "Dashboard" },
];

const VIEWS = [
  { icon: Columns3, label: "Board" },
  { icon: List, label: "List" },
  { icon: Table2, label: "Table" },
  { icon: CalendarRange, label: "Timeline" },
];

export default function Footer({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.07] bg-[#08080a]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(99,102,241,0.06),transparent_60%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr] md:gap-12">
          <div>
            <BrandMark />
            <p className="mt-5 max-w-xs text-xs leading-relaxed text-zinc-500">
              A shared workspace for small product teams. Plan projects, track
              tasks, and keep everyone facing the same blueprint.
            </p>

            <ul className="mt-5 flex flex-wrap gap-1.5">
              {VIEWS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.02] px-2.5 py-1.5 text-[10px] font-semibold text-zinc-400"
                >
                  <Icon
                    className="h-3 w-3 text-indigo-300"
                    aria-hidden="true"
                  />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Product">
            <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-zinc-500 uppercase">
              Product
            </p>
            <ul className="mt-4 space-y-2.5">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-xs font-medium text-zinc-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account">
            <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-zinc-500 uppercase">
              Account
            </p>
            <ul className="mt-4 space-y-2.5">
              {ACCOUNT_LINKS.filter(
                (link) => isSignedIn || link.href !== "/home",
              ).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs font-medium text-zinc-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} BluePrint. Built for focused teams.
          </p>
          <p className="font-mono text-[9px] font-semibold tracking-[0.18em] text-zinc-600 uppercase">
            Plan the work / ship the blueprint
          </p>
        </div>
      </div>
    </footer>
  );
}
