import { userService } from "./user.service";

export const userController = {
  async list() {
    return userService.list();
  },
};
