import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { Member } from "@/lib/models";

function isAdminAuthorized(req: NextRequest) {
  const password = req.headers.get("x-admin-password");
  return password === process.env.ADMIN_PASSWORD;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { groupId } = await params;
    const db = await getDb();
    const members = await db
      .collection<Member>("members")
      .find({ groupId })
      .sort({ joinedAt: -1 })
      .toArray();

    return NextResponse.json(members);
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const { groupId } = await params;
    const db = await getDb();

    // Check group exists
    const group = await db.collection("groups").findOne({ groupId });
    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const body = await req.json();
    const name = body?.name?.trim();
    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // Upsert: if this name already joined this group, don't duplicate
    const existing = await db
      .collection<Member>("members")
      .findOne({ groupId, name });

    if (existing) {
      return NextResponse.json(existing);
    }

    const member: Member = {
      groupId,
      name,
      joinedAt: new Date(),
    };

    await db.collection<Member>("members").insertOne(member);
    return NextResponse.json(member, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
