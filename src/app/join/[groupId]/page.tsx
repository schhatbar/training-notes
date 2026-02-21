import { notFound } from "next/navigation";
import { getDb } from "@/lib/mongodb";
import { Group } from "@/lib/models";
import MemberGate from "@/components/MemberGate";
import MessageFeed from "@/components/MessageFeed";

interface Props {
  params: Promise<{ groupId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { groupId } = await params;
  const db = await getDb();
  const group = await db.collection<Group>("groups").findOne({ groupId });
  return {
    title: group ? `${group.name} – Training Notes` : "Training Notes",
  };
}

export default async function JoinPage({ params }: Props) {
  const { groupId } = await params;
  const db = await getDb();
  const group = await db.collection<Group>("groups").findOne({ groupId });

  if (!group) notFound();

  return (
    <div className="flex flex-col" style={{ height: "100dvh" }}>
      <MemberGate groupId={group.groupId} groupName={group.name}>
        {(memberName) => (
          <div className="flex flex-col h-full">
            {/* Group header */}
            <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
              <div>
                <h1 className="font-semibold text-gray-800 text-sm">{group.name}</h1>
                <p className="text-xs text-gray-400">Training channel — read only</p>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <MessageFeed groupId={group.groupId} memberName={memberName} />
            </div>
          </div>
        )}
      </MemberGate>
    </div>
  );
}
