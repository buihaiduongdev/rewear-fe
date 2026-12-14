'use client';

import { formatIctDateTime } from '@/modules/disputes/api';
import type { UserControllerFindAll200DataDataItem } from '@/shared/api/models';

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
  users: UserControllerFindAll200DataDataItem[];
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
    <section className="border-rewear-border overflow-hidden rounded-lg border bg-white">
      {isPending ? (
        <p role="status" className="text-rewear-muted p-6 text-sm">
          Loading users…
        </p>
      ) : isError ? (
        <div role="alert" className="p-6 text-sm">
          <p>Could not load user accounts.</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 min-h-11 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : users.length === 0 ? (
        <p className="text-rewear-muted p-6 text-sm">
          No matching user accounts found.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-rewear-border bg-rewear-soft text-rewear-muted border-b text-xs font-semibold">
                <tr>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-rewear-border divide-y">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-rewear-soft/40">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">{user.fullName}</p>
                      <p className="text-rewear-muted text-xs">{user.email}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">
                      {user.role}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                          user.status === 'ACTIVE'
                            ? 'bg-rewear-accent text-rewear-text'
                            : 'bg-[#BA1A1A]/10 text-[#BA1A1A]'
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="text-rewear-muted px-4 py-3.5 font-mono text-xs">
                      {formatIctDateTime(user.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectUser(user)}
                        className="min-h-11 text-xs font-semibold underline"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-rewear-border flex items-center justify-between border-t px-4 py-3 text-xs">
            <span className="text-rewear-muted">
              Showing page {userPage} · {totalUsers} total accounts
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={userPage <= 1}
                onClick={() => onPageChange(Math.max(1, userPage - 1))}
                className="border-rewear-border min-h-11 rounded-lg border px-3 font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!hasNextUsers}
                onClick={() => onPageChange(userPage + 1)}
                className="border-rewear-border min-h-11 rounded-lg border px-3 font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
