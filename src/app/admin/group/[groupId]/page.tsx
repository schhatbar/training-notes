"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import PasswordGate, { getAdminPassword } from "@/components/PasswordGate";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import { Message, Member, Group } from "@/lib/models";

function formatTime(date: Date | string) {
  return new Date(date).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function GroupAdmin({ groupId }: { groupId: string }) {
  const [group, setGroup] = useState<Group | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [preview, setPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<"messages" | "members">("messages");
  const bottomRef = useRef<HTMLDivElement>(null);

  const password = typeof window !== "undefined" ? getAdminPassword() : "";

  async function fetchAll() {
    const [groupRes, msgRes, memRes] = await Promise.all([
      fetch(`/api/groups/${groupId}`),
      fetch(`/api/groups/${groupId}/messages`),
      fetch(`/api/groups/${groupId}/members`, {
        headers: { "x-admin-password": password },
      }),
    ]);
    if (groupRes.ok) setGroup(await groupRes.json());
    if (msgRes.ok) setMessages(await msgRes.json());
    if (memRes.ok) setMembers(await memRes.json());
  }

  useEffect(() => {
    fetchAll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    setSending(true);

    const res = await fetch(`/api/groups/${groupId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": password,
      },
      body: JSON.stringify({ content: trimmed }),
    });

    if (res.ok) {
      setContent("");
      setPreview(false);
      fetchAll();
    }
    setSending(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3">
        <Link
          href="/admin"
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          ← Back
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="font-semibold text-gray-800">{group?.name ?? "Loading…"}</h1>
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setActiveTab("messages")}
            className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === "messages"
                ? "bg-indigo-50 text-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Messages ({messages.length})
          </button>
          <button
            onClick={() => setActiveTab("members")}
            className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === "members"
                ? "bg-indigo-50 text-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Members ({members.length})
          </button>
        </div>
      </div>

      {activeTab === "members" ? (
        /* Members tab */
        <div className="max-w-2xl mx-auto w-full px-4 py-6">
          {members.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">👥</div>
              <p className="text-sm">No members have joined yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
              {members.map((m) => (
                <div key={String(m._id)} className="flex items-center justify-between px-5 py-3">
                  <span className="text-sm font-medium text-gray-800">{m.name}</span>
                  <span className="text-xs text-gray-400">Joined {formatTime(m.joinedAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Messages tab */
        <div className="flex flex-col flex-1 max-w-3xl mx-auto w-full">
          {/* Message list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <div className="text-4xl mb-3">📝</div>
                <p className="text-sm">No messages yet. Post your first message below.</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.messageId} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <MarkdownRenderer content={msg.content} />
                  <p className="text-xs text-gray-400 mt-3 border-t border-gray-100 pt-2">
                    {formatTime(msg.createdAt)}
                  </p>
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>

          {/* Compose area */}
          <div className="bg-white border-t border-gray-200 p-4">
            <form onSubmit={sendMessage}>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium">New message</span>
                <button
                  type="button"
                  onClick={() => setPreview(!preview)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 ml-auto"
                >
                  {preview ? "Edit" : "Preview"}
                </button>
              </div>

              {preview ? (
                <div className="min-h-[100px] border border-gray-200 rounded-lg p-3 bg-gray-50 text-sm">
                  {content.trim() ? (
                    <MarkdownRenderer content={content} />
                  ) : (
                    <span className="text-gray-400">Nothing to preview</span>
                  )}
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your message… (Markdown supported)"
                  rows={4}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              )}

              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={sending || !content.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm px-5 py-2 rounded-lg font-medium transition-colors"
                >
                  {sending ? "Sending…" : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GroupAdminPage() {
  const params = useParams();
  const groupId = params.groupId as string;

  return (
    <PasswordGate>
      <GroupAdmin groupId={groupId} />
    </PasswordGate>
  );
}
