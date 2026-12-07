import type { NextRequest } from "next/server";
import { readCertificate } from "@/lib/certificates/render";

export async function GET(_request: NextRequest, ctx: RouteContext<"/api/certificates/[id]">) {
  const { id } = await ctx.params;
  const image = await readCertificate(id);
  if (!image) {
    return new Response("Сертификат не найден", { status: 404 });
  }
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": `inline; filename="certificate-${id}.jpg"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
