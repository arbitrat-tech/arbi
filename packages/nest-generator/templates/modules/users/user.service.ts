import { Injectable } from "@nestjs/common";
import { UserRepository } from "./user.repository";
import type { User } from "./user.schema";

@Injectable()
export class UserService {
  constructor(private readonly users: UserRepository) {}

  async list(): Promise<User[]> {
    return this.users.list();
  }
}
