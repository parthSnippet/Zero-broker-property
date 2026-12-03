import { UserAccount, UserRole } from '../types/marketplace';

export const userService = {
  getUsers(users: UserAccount[], roleFilter?: UserRole | 'all'): UserAccount[] {
    if (!roleFilter || roleFilter === 'all') return users;
    return users.filter((u) => u.role === roleFilter);
  },

  getUserById(users: UserAccount[], id?: string): UserAccount | undefined {
    if (!id) return undefined;
    return users.find((u) => u.id === id);
  },

  getRiskUsers(users: UserAccount[]): UserAccount[] {
    return users.filter((u) => u.status === 'Flagged' || u.status === 'Blocked');
  },

  getBlockedUsers(users: UserAccount[]): UserAccount[] {
    return users.filter((u) => u.status === 'Blocked');
  },
};
