/**
 * POST /api/request
 * Creates a new entry in the Client Requests Notion database.
 */

import { getClientByEmail, createClientRequest } from "./_notion";

interface Env {
  NOTION_TOKEN: string;
  NOTION_CLIENTS_DB_ID: string;
  NOTION_CLIENT_REQUESTS_DB_ID: string;
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  try {
    const email = (ctx.data as any).email as string;

    const client = await getClientByEmail(
      ctx.env.NOTION_TOKEN,
      ctx.env.NOTION_CLIENTS_DB_ID,
      email
    );
    if (!client) return json({ error: "Client not found." }, 404);

    let body: { subject?: unknown; message?: unknown };
    try {
      body = await ctx.request.json();
    } catch {
      return json({ error: "Invalid request body." }, 400);
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";

    if (!message) {
      return json({ error: "Message is required." }, 400);
    }
    if (message.length > 5000) {
      return json({ error: "Message is too long (max 5000 characters)." }, 400);
    }
    if (subject.length > 200) {
      return json({ error: "Subject is too long (max 200 characters)." }, 400);
    }

    await createClientRequest(
      ctx.env.NOTION_TOKEN,
      ctx.env.NOTION_CLIENT_REQUESTS_DB_ID,
      client.notionPageId,
      client.name,
      subject,
      message
    );

    return json({ ok: true });
  } catch (err) {
    console.error("[/api/request]", err);
    return json({ error: "Failed to send request." }, 500);
  }
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
