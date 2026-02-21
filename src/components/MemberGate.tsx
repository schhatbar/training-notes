"use client";

import { useState, useEffect, ReactNode } from "react";

interface Props {
  groupId: string;
  groupName: string;
  children: (memberName: string) => ReactNode;
}

export default function MemberGate({ groupId, groupName, children }: Props) {
  const storageKey = `tn_member_${groupId}`;
  const [memberName, setMemberName] = useState<string | null>(null);
  const [inputName, setInputName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setMemberName(parsed.name);
      } catch {
        localStorage.removeItem(storageKey);
      }
    }
    setChecking(false);
  }, [storageKey]);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const name = inputName.trim();
    if (!name) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/groups/${groupId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong");
        return;
      }

      localStorage.setItem(storageKey, JSON.stringify({ name, joinedAt: new Date().toISOString() }));
      setMemberName(name);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) return null;

  if (memberName) return <>{children(memberName)}</>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">👋</div>
          <h1 className="text-xl font-semibold text-gray-800">{groupName}</h1>
          <p className="text-sm text-gray-500 mt-1">Enter your name to join and view messages</p>
        </div>
        <form onSubmit={handleJoin} className="space-y-4">
          <input
            type="text"
            value={inputName}
            onChange={(e) => setInputName(e.target.value)}
            placeholder="Your name"
            autoFocus
            required
            maxLength={60}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? "Joining…" : "Join Group"}
          </button>
        </form>
      </div>
    </div>
  );
}
