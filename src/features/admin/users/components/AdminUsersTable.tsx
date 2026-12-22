'use client';

import { formatIctDateTime } from '@/modules/disputes/api';
import type { UserControllerFindAll200DataDataItem } from '@/shared/api/models';
import { ListPagination } from '@/shared/components/marketplace/ListPagination';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';
import { Badge } from '@/shared/components/ui/badge';

const USER_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended',
};

type AdminUserRow = UserControllerFindAll200DataDataItem & {
  codReturnCount?: number;
  disputeCount?: number;
};

export function AdminUsersTable({
  users,
  totalUsers,
  userPage,
  hasNextUsers,
  isPending,
  isError,
  onRetry,
  onSelectUser,
  onPageChange,
}: {
  users: AdminUserRow[];
  totalUsers: number;
  userPage: number;
  hasNextUsers: boolean;
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectUser: (user: UserControllerFindAll200DataDataItem) => void;
  onPageChange: (nextPage: number) => void;
}) {
  return (
    <WorkspaceTableShell
      headers={[
        'Account',
        'Role',
        'Status',
        'Risk / Activity',
        'Joined',
        { label: 'Action', className: 'text-right' },
      ]}
      isLoading={isPending}
      loadingText="Loading users…"
      error={isError ? 'Could not load user accounts.' : null}
      onRetry={onRetry}
      isEmpty={users.length === 0}
      emptyText="No matching user accounts found."
      pagination={
        !isPending && !isError && users.length > 0 ? (
          <div className="flex items-center justify-between text-xs">
            <span className="text-rewear-muted">
              Showing page {userPage} · {totalUsers} total accounts
            </span>
            <ListPagination
              page={userPage}
              hasNext={hasNextUsers}
              onPageChange={onPageChange}
              className="w-auto pt-0"
            />
          </div>
        ) : undefined
      }
    >
      {users.map((user) => (
        <tr
          key={user.id}
          onClick={() => onSelectUser(user)}
          className="hover:bg-rewear-soft/40 cursor-pointer transition"
        >
          <td className="px-4 py-3.5">
            <p className="font-semibold">{user.fullName}</p>
            <p className="text-rewear-muted text-xs">{user.email}</p>
          </td>
          <td className="px-4 py-3.5 text-xs">{user.role}</td>
          <td className="px-4 py-3.5">
            <Badge
              variant={user.status === 'ACTIVE' ? 'success' : 'destructive'}
            >
              {USER_STATUS_LABELS[user.status] ?? user.status}
            </Badge>
          </td>
          <td className="px-4 py-3.5">
            {(user.codReturnCount ?? 0) > 0 || (user.disputeCount ?? 0) > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {(user.codReturnCount ?? 0) > 0 ? (
                  <Badge
                    variant={
                      (user.codReturnCount ?? 0) >= 3
                        ? 'destructive'
                        : 'warning'
                    }
                  >
                    {user.codReturnCount} COD{' '}
                    {user.codReturnCount === 1 ? 'return' : 'returns'}
                  </Badge>
                ) : null}
                {(user.disputeCount ?? 0) > 0 ? (
                  <Badge variant="secondary">
                    {user.disputeCount}{' '}
                    {user.disputeCount === 1 ? 'dispute' : 'disputes'}
                  </Badge>
                ) : null}
              </div>
            ) : (
              <span className="text-rewear-muted text-xs">—</span>
            )}
          </td>
          <td className="text-rewear-muted px-4 py-3.5 text-xs">
            {formatIctDateTime(user.createdAt)}
          </td>
          <td className="px-4 py-3.5 text-right">
            <button
              type="button"
              onClick={() => onSelectUser(user)}
              className="text-rewear-text hover:text-rewear-muted cursor-pointer text-sm font-semibold underline-offset-4 hover:underline"
            >
              Manage
            </button>
          </td>
        </tr>
      ))}
    </WorkspaceTableShell>
  );
}
