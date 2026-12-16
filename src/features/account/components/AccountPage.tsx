'use client';

import Link from 'next/link';

import { CartLink } from '@/modules/cart/components/CartLink';
import { MarketplaceFooter } from '@/shared/components/marketplace/MarketplaceFooter';
import { MarketplaceHeader } from '@/shared/components/marketplace/MarketplaceHeader';
import { MobileNavigation } from '@/shared/components/marketplace/MobileNavigation';
import { Badge } from '@/shared/components/ui/badge';
import { formatShortDate } from '@/shared/utils/date';
import { UserCheck } from 'lucide-react';

import { useAccountPage } from '../hooks/use-account-page';
import { AccountAddressesSection } from './AccountAddressesSection';

export function AccountPage() {
  const {
    status,
    enabled,
    userId,
    profile,
    fullName,
    isProfileDirty,
    validationError,
    isSavingProfile,
    saveProfileError,
    handleFullNameChange,
    handleSaveProfile,
    isProfilePending,
    isProfileError,
    refetchProfile,
    invitations,
    now,
    isAcceptingInvitation,
    handleAcceptInvitation,
    handleSearch,
  } = useAccountPage();

  return (
    <div className="bg-rewear-surface text-rewear-text flex min-h-dvh flex-col">
      <MarketplaceHeader
        cartAction={<CartLink />}
        search=""
        onSearch={handleSearch}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[960px] flex-1 space-y-10 px-4 pt-4 pb-12 md:px-12 md:py-12"
      >
        <div className="border-rewear-border border-b pb-6">
          <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
            Profile &amp; addresses
          </h1>
        </div>

        {status === 'loading' ? (
          <p role="status" className="text-rewear-muted py-10">
            Loading your account…
          </p>
        ) : !enabled ? (
          <p role="alert" className="py-10">
            Your session has expired.{' '}
            <Link href="/login" className="underline">
              Sign in again
            </Link>{' '}
            to manage your account.
          </p>
        ) : (
          <div className="space-y-10">
            <section
              aria-labelledby="profile-heading"
              className="border-rewear-border space-y-5 border p-6"
            >
              <h2
                id="profile-heading"
                className="text-[22px] leading-7 font-semibold tracking-[-0.02em]"
              >
                Profile
              </h2>

              {isProfilePending ? (
                <p role="status" className="text-rewear-muted text-sm">
                  Loading profile…
                </p>
              ) : isProfileError ? (
                <div role="alert" className="space-y-2 text-sm">
                  <p>Could not load your profile details.</p>
                  <button
                    type="button"
                    onClick={refetchProfile}
                    className="min-h-11 cursor-pointer font-semibold underline"
                  >
                    Retry
                  </button>
                </div>
              ) : profile ? (
                <form
                  onSubmit={handleSaveProfile}
                  noValidate
                  className="space-y-5"
                >
                  <div className="grid gap-4 text-sm sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="account-display-name"
                        className="text-rewear-muted block text-xs font-semibold"
                      >
                        Display name
                      </label>
                      <input
                        id="account-display-name"
                        type="text"
                        required
                        maxLength={255}
                        value={fullName}
                        disabled={isSavingProfile}
                        onChange={(event) =>
                          handleFullNameChange(event.target.value)
                        }
                        placeholder="e.g. Nguyen Minh Anh"
                        className="border-rewear-border bg-rewear-surface text-rewear-text placeholder:text-rewear-muted focus:border-rewear-text min-h-11 w-full border px-3.5 text-sm font-medium focus:outline-none"
                      />
                      {validationError && (
                        <p role="alert" className="text-destructive text-xs">
                          {validationError}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="account-email"
                        className="text-rewear-muted block text-xs font-semibold"
                      >
                        Email
                      </label>
                      <input
                        id="account-email"
                        type="email"
                        value={profile.email}
                        disabled
                        readOnly
                        className="border-rewear-border bg-rewear-soft/70 text-rewear-muted min-h-11 w-full cursor-not-allowed border px-3.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="bg-rewear-soft/60 flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                    <span className="text-rewear-muted text-xs font-semibold">
                      Shop membership
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {profile.shop ? (
                        <Link
                          href="/selling"
                          className="inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"
                        >
                          <span>{profile.shop.name}</span>
                          <Badge variant="secondary">
                            {profile.shop.memberRole}
                          </Badge>
                          <span aria-hidden="true">→</span>
                        </Link>
                      ) : (
                        <Link
                          href="/selling/open"
                          className="font-semibold underline underline-offset-4"
                        >
                          Open a shop →
                        </Link>
                      )}
                    </div>
                  </div>

                  {saveProfileError && (
                    <p role="alert" className="text-destructive text-sm">
                      {saveProfileError}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!isProfileDirty || isSavingProfile}
                      className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 min-h-11 cursor-pointer px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSavingProfile ? 'Saving…' : 'Save changes'}
                    </button>
                  </div>
                </form>
              ) : null}
            </section>

            {invitations.length > 0 && (
              <section
                aria-labelledby="invitations-heading"
                className="border-rewear-border bg-rewear-soft/40 space-y-4 border p-6"
              >
                <div className="flex items-center gap-2">
                  <UserCheck size={18} aria-hidden="true" />
                  <h2
                    id="invitations-heading"
                    className="text-lg font-semibold"
                  >
                    Pending shop invitations
                  </h2>
                </div>
                <div className="space-y-3">
                  {invitations.map((invitation) => {
                    const expired =
                      now !== undefined &&
                      Date.parse(invitation.expiresAt) <= now;
                    return (
                      <div
                        key={invitation.id}
                        className="border-rewear-border bg-rewear-surface flex flex-wrap items-center justify-between gap-4 border p-4"
                      >
                        <div>
                          <p className="font-semibold">
                            {invitation.shop?.name ?? 'Shop team invitation'}
                          </p>
                          <p className="text-rewear-muted text-xs">
                            {expired ? 'Expired' : 'Expires'}{' '}
                            {formatShortDate(invitation.expiresAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={
                            now === undefined ||
                            expired ||
                            isAcceptingInvitation
                          }
                          onClick={() =>
                            void handleAcceptInvitation(invitation.id)
                          }
                          className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 min-h-11 cursor-pointer px-4 text-sm font-semibold transition disabled:opacity-50"
                        >
                          {isAcceptingInvitation
                            ? 'Accepting…'
                            : 'Accept invitation'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <AccountAddressesSection enabled={enabled} userId={userId} />
          </div>
        )}
      </main>

      <MarketplaceFooter showOnMobile />
      <MobileNavigation
        cartAction={
          <CartLink className="bg-rewear-soft flex min-h-11 items-center justify-center px-2 text-center" />
        }
      />
    </div>
  );
}
