import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { Group } from "@/lib/models";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const { groupId } = await params;
    const db = await getDb();
    const group = await db
      .collection<Group>("groups")
      .findOne({ groupId });

    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    return NextResponse.json(group);
  } catch {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
