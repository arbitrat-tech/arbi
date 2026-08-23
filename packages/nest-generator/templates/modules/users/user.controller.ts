import { Controller, Get } from "@nestjs/common";
import { UserService } from "./user.service";
import type { User } from "./user.schema";

@Controller("users")
export class UserController {
  constructor(private readonly users: UserService) {}

  @Get()
  async list(): Promise<User[]> {
    return this.users.list();
  }
}
