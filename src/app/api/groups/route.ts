import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getDb } from "@/lib/mongodb";
import { Group } from "@/lib/models";

function isAdminAuthorized(req: NextRequest) {
  const password = req.headers.get("x-admin-password");
  return password === process.env.ADMIN_PASSWORD;
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const db = await getDb();
    const groups = await db
      .collection<Group>("groups")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const memberCounts = await db
      .collection("members")
      .aggregate([{ $group: { _id: "$groupId", count: { $sum: 1 } } }])
      .toArray();

    const messageCounts = await db
      .collection("messages")
      .aggregate([{ $group: { _id: "$groupId", count: { $sum: 1 } } }])
      .toArray();

    const memberMap = Object.fromEntries(
      memberCounts.map((m) => [m._id, m.count])
    );
    const messageMap = Object.fromEntries(
      messageCounts.map((m) => [m._id, m.count])
    );

    const result = groups.map((g) => ({
      ...g,
      memberCount: memberMap[g.groupId] ?? 0,
      messageCount: messageMap[g.groupId] ?? 0,
    }));

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = body?.name?.trim();
    if (!name) {
      return NextResponse.json({ error: "Group name is required" }, { status: 400 });
    }

    const db = await getDb();
    const group: Group = {
      groupId: nanoid(10),
      name,
      createdAt: new Date(),
    };

    await db.collection<Group>("groups").insertOne(group);
    return NextResponse.json(group, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
