import { handleApi } from "@/lib/api/handle-api";
import { userController } from "@/src/modules/users";

export const GET = handleApi(async () => userController.list());
