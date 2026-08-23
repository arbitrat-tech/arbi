import { Injectable } from "@nestjs/common";
import type { User } from "./user.schema";

const users: User[] = [];

@Injectable()
export class UserRepository {
  async list(): Promise<User[]> {
    return users;
  }
}
