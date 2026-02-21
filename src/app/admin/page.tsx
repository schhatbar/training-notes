"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PasswordGate, { getAdminPassword } from "@/components/PasswordGate";
import { GroupWithStats } from "@/lib/models";

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button
      onClick={copy}
      className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
    >
      {copied ? "Copied!" : "Copy link"}
    </button>
  );
}

function AdminDashboard() {
  const [groups, setGroups] = useState<GroupWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [showForm, setShowForm] = useState(false);

  const appUrl =
    typeof window !== "undefined" ? window.location.origin : "";

  async function fetchGroups() {
    const password = getAdminPassword();
    const res = await fetch("/api/groups", {
      headers: { "x-admin-password": password },
    });
    if (res.ok) {
      const data = await res.json();
      setGroups(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchGroups();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createGroup(e: React.FormEvent) {
    e.preventDefault();
    const name = newGroupName.trim();
    if (!name) return;
    setCreating(true);

    const password = getAdminPassword();
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": password,
      },
      body: JSON.stringify({ name }),
    });

    if (res.ok) {
      setNewGroupName("");
      setShowForm(false);
      fetchGroups();
    }
    setCreating(false);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-800">Training Notes</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg font-medium transition-colors"
        >
          + New Group
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Create group form */}
        {showForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="font-medium text-gray-800 mb-4">Create a new group</h2>
            <form onSubmit={createGroup} className="flex gap-3">
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Group name (e.g. React Batch 3)"
                autoFocus
                required
                maxLength={100}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={creating}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm px-4 py-2 rounded-lg font-medium"
              >
                {creating ? "Creating…" : "Create"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-sm px-3 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            </form>
          </div>
        )}

        {/* Groups list */}
        {loading ? (
          <p className="text-sm text-gray-400 text-center py-16">Loading…</p>
        ) : groups.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">📚</div>
            <p className="text-sm">No groups yet. Create your first group to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => {
              const joinUrl = `${appUrl}/join/${group.groupId}`;
              return (
                <div
                  key={group.groupId}
                  className="bg-white rounded-xl border border-gray-200 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-semibold text-gray-800 truncate">{group.name}</h2>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Created {formatDate(group.createdAt)}
                      </p>
                    </div>
                    <Link
                      href={`/admin/group/${group.groupId}`}
                      className="text-sm bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors"
                    >
                      Open →
                    </Link>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-sm text-gray-500">
                      <span className="font-medium text-gray-700">{group.memberCount}</span>{" "}
                      {group.memberCount === 1 ? "member" : "members"}
                    </span>
                    <span className="text-sm text-gray-500">
                      <span className="font-medium text-gray-700">{group.messageCount}</span>{" "}
                      {group.messageCount === 1 ? "message" : "messages"}
                    </span>
                  </div>

                  {/* Join link */}
                  <div className="mt-3 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-xs text-gray-500 truncate flex-1">{joinUrl}</span>
                    <CopyButton text={joinUrl} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <PasswordGate>
      <AdminDashboard />
    </PasswordGate>
  );
}
