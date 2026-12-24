import type { ReactNode } from 'react';

import Image from 'next/image';
import Link from 'next/link';

import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { dmSans } from '@/shared/config/fonts';

export function LoginShell({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${dmSans.className} flex min-h-dvh flex-col bg-white text-[#1a1c1d] [--foreground:#1a1c1d] [--muted-foreground:#5f5e5e] [&_a]:underline-offset-4 [&_a:focus-visible]:rounded-sm [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-[5px] [&_a:focus-visible]:outline-[#1a1c1d] [&_a:hover]:underline`}
    >
      <header className="flex h-20 items-center justify-between px-12 text-sm leading-5 font-semibold max-[1150px]:px-8 max-[767px]:h-[72px] max-[767px]:px-6">
        <Link
          href="/"
          aria-label="RE.WEAR home"
          className="text-[22px] leading-7 tracking-[-0.44px] whitespace-nowrap"
        >
          RE.WEAR
        </Link>
        <Link href="/" className="whitespace-nowrap">
          Back to marketplace
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-[1536px] flex-1 items-center gap-16 p-12 max-[1150px]:gap-10 max-[1150px]:p-8 max-[767px]:min-h-[620px] max-[767px]:px-6 max-[767px]:pt-10 max-[767px]:pb-16">
        <div className="relative h-[760px] min-w-0 flex-1 max-[1150px]:h-[680px] max-[767px]:hidden">
          <Image
            src="/images/login-editorial.jpg"
            alt="Curated pre-owned denim jacket, wool coat, overshirt, knit sweater, and striped shirt on a minimalist rack"
            fill
            preload
            sizes="(max-width: 767px) 1px, (max-width: 1279px) 48vw, 608px"
            className="object-cover"
          />
        </div>
        <section
          className="flex w-[512px] shrink-0 flex-col gap-6 max-[1150px]:w-[44%] max-[767px]:mx-auto max-[767px]:w-full max-[767px]:max-w-[512px]"
          aria-label="Sign in to RE.WEAR"
        >
          {children}
        </section>
      </main>
      <MarketplaceFooter showOnMobile />
    </div>
  );
}
