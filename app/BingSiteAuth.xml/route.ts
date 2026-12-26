export const dynamic = "force-static";

export function GET() {
  const xml = process.env.BING_SITE_XML_BASE64;
  if (!xml) return new Response(null, { status: 404 });
  return new Response(Buffer.from(xml, "base64"), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
