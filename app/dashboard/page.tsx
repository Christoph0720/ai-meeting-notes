"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

type Meeting = {
  id: string;
  summary: string;
  created_at: string;
};

export default function DashboardPage() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  useEffect(() => {
  const loadMeetings = async () => {
    const { data: userData } = await supabase.auth.getUser();
    const currentUser = userData.user;

    if (!currentUser) {
      setMeetings([]); // 🔥 leer wenn nicht eingeloggt
      return;
    }

    const { data, error } = await supabase
      .from("meetings")
      .select("id, summary, created_at")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (!error) setMeetings(data || []);
  };

  loadMeetings();
}, []);

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {meetings.length === 0 ? (
        <p className="text-gray-400">No meetings yet.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {meetings.map((meeting) => (
            <Link
              key={meeting.id}
              href={`/meeting/${meeting.id}`}
              className="bg-gray-900 p-6 rounded-xl hover:bg-gray-800 transition shadow-lg"
            >
              <p className="text-xs text-gray-400 mb-2">
                {new Date(meeting.created_at).toLocaleString()}
              </p>

              <p className="line-clamp-4 text-gray-200">
                {meeting.summary}
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}