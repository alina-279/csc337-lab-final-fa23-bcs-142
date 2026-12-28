import { proxy, route } from "@/lib/route";

export const GET = route(async (req, ctx) =>
  proxy(`/api/v1/resources${new URL(req.url).search}`, ctx),
);
