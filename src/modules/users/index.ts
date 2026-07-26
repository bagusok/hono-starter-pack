import { OpenAPIHono } from '@hono/zod-openapi';
import {
  listUsersRoute, getUserRoute, updateUserRoute, deleteUserRoute,
} from '@/modules/users/users.routes';
import {
  listUsersHandler, getUserHandler, updateUserHandler, deleteUserHandler,
} from '@/modules/users/users.handlers';

const app = new OpenAPIHono();

app.openapi(listUsersRoute, listUsersHandler);
app.openapi(getUserRoute, getUserHandler);
app.openapi(updateUserRoute, updateUserHandler);
app.openapi(deleteUserRoute, deleteUserHandler);

export default app;
