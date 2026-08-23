import type { User } from "./user.schema";

const users: User[] = [];

export const userRepository = {
  async list(): Promise<User[]> {
    return users;
  },
};
