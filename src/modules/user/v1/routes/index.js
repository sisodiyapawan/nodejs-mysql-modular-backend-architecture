import { Router } from "express";
import { userAuth } from "../auth/routes";;
import { userProfile } from "../profile/routes";

const userV1ApiRoutes = new Router();
userV1ApiRoutes.use("/auth", userAuth);
userV1ApiRoutes.use("/profile", userProfile);

export { userV1ApiRoutes };