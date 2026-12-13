import { currentUser } from "@/server/auth";
import { sessionView } from "@/server/couple";
import { ok, route } from "@/server/http";

export const GET = route(async () => ok(await sessionView(await currentUser())));
