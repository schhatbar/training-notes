import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getDb } from "@/lib/mongodb";
import { Message } from "@/lib/models";

function isAdminAuthorized(req: NextRequest) {
  const password = req.headers.get("x-admin-password");
  return password === process.env.ADMIN_PASSWORD;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const { groupId } = await params;
    const db = await getDb();
    const messages = await db
      .collection<Message>("messages")
      .find({ groupId })
      .sort({ createdAt: 1 })
      .toArray();

    return NextResponse.json(messages);
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { groupId } = await params;
    const db = await getDb();

    // Check group exists
    const group = await db.collection("groups").findOne({ groupId });
    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const body = await req.json();
    const content = body?.content?.trim();
    if (!content) {
      return NextResponse.json({ error: "Message content is required" }, { status: 400 });
    }

    const message: Message = {
      messageId: nanoid(12),
      groupId,
      content,
      createdAt: new Date(),
    };

    await db.collection<Message>("messages").insertOne(message);
    return NextResponse.json(message, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
