import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { translate, wantsRussian } from "./i18n";

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string, public fields?: Record<string, string>) {
    super(message);
  }
}

export const errors = {
  unauthorized: () => new HttpError(401, "unauthorized", "Please sign in"),
  forbidden: (msg = "You can't do that") => new HttpError(403, "forbidden", msg),
  noCouple: () => new HttpError(403, "no_couple", "Connect with your person first"),
  notFound: (msg = "Not found") => new HttpError(404, "not_found", msg),
  conflict: (msg: string) => new HttpError(409, "conflict", msg),
  validation: (msg: string, fields?: Record<string, string>) => new HttpError(422, "validation", msg, fields),
  rateLimited: () => new HttpError(429, "rate_limited", "Too many tries. Take a breath and try again in a minute"),
};

export const ok = <T>(data: T, status = 200) => NextResponse.json(data, { status });
export const noContent = () => new NextResponse(null, { status: 204 });

/** Wraps a route handler: maps HttpError / ZodError to the ApiError shape, hides internals. */
export function route<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (e) {
      const ru = wantsRussian(args[0]);
      const tr = (m: string) => translate(m, ru);
      const trFields = (f?: Record<string, string>) => f && Object.fromEntries(Object.entries(f).map(([k, v]) => [k, tr(v)]));
      if (e instanceof HttpError) {
        return NextResponse.json({ error: { code: e.code, message: tr(e.message), fields: trFields(e.fields) } }, { status: e.status });
      }
      if (e instanceof ZodError) {
        const fields: Record<string, string> = {};
        for (const i of e.issues) fields[String(i.path[0] ?? "_")] ??= i.message;
        return NextResponse.json({ error: { code: "validation", message: tr("Please check the highlighted fields"), fields: trFields(fields) } }, { status: 422 });
      }
      // Next.js uses thrown errors for control flow during prerendering — let those through
      if (e && typeof e === "object" && "digest" in e) throw e;
      console.error("[api]", e);
      return NextResponse.json({ error: { code: "internal", message: tr("Something went wrong on our side") } }, { status: 500 });
    }
  };
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try { raw = await req.json(); } catch { raw = {}; }
  return schema.parse(raw);
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}
