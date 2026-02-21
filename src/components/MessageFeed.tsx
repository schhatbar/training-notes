"use client";

import { useEffect, useRef, useState } from "react";
import { Message } from "@/lib/models";
import MarkdownRenderer from "./MarkdownRenderer";

interface Props {
  groupId: string;
  memberName: string;
}

function formatTime(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessageFeed({ groupId, memberName }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function fetchMessages() {
    try {
      const res = await fetch(`/api/groups/${groupId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } finally {
      setLoading(false);
    }
  }

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initial load + poll every 10 seconds
  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 10000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        Loading messages…
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-white flex items-center justify-between">
        <span className="text-sm text-gray-500">
          Viewing as <span className="font-medium text-gray-700">{memberName}</span>
        </span>
        <span className="text-xs text-gray-400">Auto-refreshes every 10s</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm py-16">
            <span className="text-4xl mb-3">📭</span>
            <p>No messages yet. Check back soon!</p>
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
    </div>
  );
}
