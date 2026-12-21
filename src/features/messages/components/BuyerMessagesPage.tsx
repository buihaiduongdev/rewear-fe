'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { CartLink } from '@/modules/cart/components/CartLink';
import { MessageWorkspace } from '@/modules/chat/components/MessageWorkspace';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';

export function BuyerMessagesPage() {
  const router = useRouter();
  const params = useSearchParams();

  return (
    <div className="bg-rewear-surface text-rewear-text flex h-dvh flex-col overflow-hidden">
      <div className="border-rewear-border shrink-0 border-b">
        <MarketplaceHeader
          cartAction={<CartLink />}
          search=""
          onSearch={(value) =>
            router.push(`/products?search=${encodeURIComponent(value)}`)
          }
        />
      </div>
      <main id="main-content" className="flex min-h-0 w-full flex-1 flex-col">
        <MessageWorkspace
          side="BUYER"
          initialShopId={params.get('shopId') ?? undefined}
          initialProductId={params.get('productId') ?? undefined}
          initialOrderId={params.get('orderId') ?? undefined}
        />
      </main>
      <div className="border-rewear-border shrink-0 border-t md:hidden">
        <MobileNavigation cartAction={<CartLink variant="tile" />} />
      </div>
    </div>
  );
}
