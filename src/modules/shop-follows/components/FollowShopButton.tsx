'use client';

import { useSession } from 'next-auth/react';

import { AccountFollowShopButton } from './AccountFollowShopButton';

export type FollowShopButtonProps = {
  shopId: string;
  shopName: string;
  variant?: 'default' | 'accent';
  className?: string;
};

export function FollowShopButton(props: FollowShopButtonProps) {
  const { data: session, status } = useSession();
  return (
    <AccountFollowShopButton
      key={`${session?.user.id ?? status}:${props.shopId}`}
      {...props}
    />
  );
}
