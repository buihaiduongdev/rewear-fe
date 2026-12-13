'use client';

import Image from 'next/image';
import Link from 'next/link';

import { CartLink } from '@/modules/cart/components/CartLink';
import { ShopCard } from '@/modules/shop';
import { getPublicShopListItems } from '@/modules/shop/api/public-shop-list';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { Button } from '@/shared/components/ui/button';
import { Compass, Store, Tag } from 'lucide-react';
import { useSession } from 'next-auth/react';

import { useHomeCatalog } from '../hooks/use-home-catalog';
import { CategoryFilterBar } from './CategoryFilterBar';
import { ProductGridSection } from './ProductGridSection';
import { SectionState } from './SectionState';

const primaryButtonClass =
  'h-[52px] w-full gap-2 rounded-none border-0 bg-rewear-accent px-5 py-3 text-sm leading-5 font-normal text-rewear-text shadow-none hover:bg-rewear-accent/90 md:w-52';

export function HomePage() {
  const {
    search,
    categoryId,
    shopId,
    categories,
    shops,
    products,
    updateFilters,
  } = useHomeCatalog();
  const { data: session, status: sessionStatus } = useSession();
  const isAuthenticated = sessionStatus === 'authenticated' && !session?.error;
  const items = products.data?.data.data ?? [];
  const shopItems = getPublicShopListItems(shops.data?.data).slice(0, 2);
  const hasFilters = Boolean(search || categoryId || shopId);

  return (
    <>
      <MarketplaceHeader
        cartAction={<CartLink />}
        search={search}
        onSearch={(value) =>
          updateFilters({ search: value, shopId: undefined, view: 'all' })
        }
      />
      <main
        id="main-content"
        className="mx-auto flex w-full max-w-[1536px] flex-1 flex-col gap-6 px-4 py-4 md:gap-[88px] md:px-12 md:py-12"
      >
        <section
          aria-labelledby="home-title"
          className="flex flex-col gap-6 md:flex-row md:gap-16"
        >
          <div className="flex flex-col items-start gap-6 md:min-h-[660px] md:min-w-0 md:flex-[592] md:justify-center md:gap-7">
            <h1
              id="home-title"
              className="text-[40px] leading-[46px] font-semibold tracking-[-0.02em] lg:text-[64px] lg:leading-[68px]"
            >
              Good pieces.
              <br />
              Next chapter.
            </h1>
            <div className="flex w-full items-center gap-7">
              <Button
                render={<Link href="/products" />}
                nativeButton={false}
                className={primaryButtonClass}
              >
                <Compass size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Explore clothing</span>
              </Button>
              {!isAuthenticated ? (
                <Link
                  href="/register"
                  className="hidden shrink-0 items-center gap-1.5 text-sm leading-5 font-semibold hover:underline md:inline-flex"
                >
                  <Tag size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Start selling</span>
                </Link>
              ) : (
                <Link
                  href="/selling"
                  className="hidden shrink-0 items-center gap-1.5 text-sm leading-5 font-semibold hover:underline md:inline-flex"
                >
                  <Store size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Seller workspace</span>
                </Link>
              )}
            </div>
          </div>
          <div className="relative aspect-[358/448] w-full md:aspect-[528/660] md:min-w-0 md:flex-[528]">
            <Image
              src="/images/home/hero.jpg"
              alt="Three pre-owned garments—a trench coat, denim jacket, and knit sweater—spaced on an oak rail"
              fill
              preload
              sizes="(min-width: 1536px) 656px, (min-width: 768px) 44vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>

        <section
          id="new-arrivals"
          aria-labelledby="arrivals-title"
          className="flex scroll-mt-6 flex-col gap-6 md:gap-8"
        >
          <div className="flex items-center justify-between gap-6">
            <h2
              id="arrivals-title"
              className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]"
            >
              Just landed.
            </h2>
          </div>
          <CategoryFilterBar
            categories={categories.data?.data}
            selectedCategoryId={categoryId}
            isError={categories.isError}
            onRetry={() => void categories.refetch()}
            onSelect={(nextCategoryId) =>
              updateFilters({ categoryId: nextCategoryId })
            }
          />
          <ProductGridSection
            items={items}
            isPending={products.isPending}
            isFetching={products.isFetching}
            isError={products.isError}
            hasFilters={hasFilters}
            onRetry={() => void products.refetch()}
            onSelectShop={(selectedShopId) =>
              updateFilters({ shopId: selectedShopId })
            }
          />
          <Link
            href="/products"
            className="min-h-11 w-fit text-sm font-semibold hover:underline"
          >
            Browse all clothing
          </Link>
        </section>

        <section
          aria-labelledby="shops-title"
          className="flex flex-col gap-6 md:gap-8"
        >
          <h2
            id="shops-title"
            className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]"
          >
            <span className="md:hidden">Independent shops</span>
            <span className="hidden md:inline">Find your kind of shop.</span>
          </h2>
          <div>
            {shops.isError || shops.isPending || shopItems.length === 0 ? (
              <SectionState
                isPending={shops.isPending}
                isError={shops.isError}
                onRetry={() => void shops.refetch()}
                emptyTitle="Meet your next favourite shop, soon"
                emptyDescription="Independent shops will appear here when they open."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 md:gap-8">
                {shopItems.map((shop) => (
                  <ShopCard
                    key={shop.id}
                    shop={shop}
                    onExplore={(id) =>
                      updateFilters({
                        shopId: id,
                        categoryId: undefined,
                        search: undefined,
                        view: 'all',
                      })
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section
          aria-label="Start selling"
          className="bg-rewear-text md:text-rewear-text flex flex-col gap-6 p-6 text-white md:relative md:min-h-[400px] md:flex-row md:gap-0 md:bg-transparent md:p-0"
        >
          <h2 className="order-first text-[40px] leading-[46px] font-semibold tracking-[-0.02em] md:hidden">
            Make room.
            <br />
            Pass it on.
          </h2>
          <div className="relative h-[180px] w-full md:aspect-[592/400] md:h-auto md:w-1/2">
            <Image
              src="/images/home/selling.jpg"
              alt="A rail of pre-loved knitwear and dresses"
              fill
              sizes="(min-width: 1536px) 720px, (min-width: 768px) 50vw, 90vw"
              className="object-cover"
            />
          </div>
          <div className="md:bg-rewear-soft flex flex-col items-start gap-6 md:w-1/2 md:justify-center md:p-12">
            <h2 className="hidden text-[40px] leading-[46px] font-semibold tracking-[-0.02em] md:block">
              Make room.
              <br />
              Pass it on.
            </h2>
            <Button
              render={
                <Link href={isAuthenticated ? '/selling' : '/register'} />
              }
              nativeButton={false}
              className={primaryButtonClass}
            >
              <Tag size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Start selling</span>
            </Button>
          </div>
        </section>
      </main>
      <MarketplaceFooter />
      <nav
        aria-label="Mobile navigation"
        className="grid grid-cols-3 gap-3.5 px-4 py-4 text-sm leading-5 font-semibold md:hidden"
      >
        <Link
          href="/"
          aria-current="page"
          className="bg-rewear-soft flex min-h-11 items-center px-3"
        >
          Home
        </Link>
        <Link
          href="/products"
          className="bg-rewear-soft flex min-h-11 items-center px-3"
        >
          Shop
        </Link>
        <CartLink className="bg-rewear-soft flex min-h-11 items-center px-3" />
      </nav>
    </>
  );
}
