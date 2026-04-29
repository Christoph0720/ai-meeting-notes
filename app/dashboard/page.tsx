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
        setMeetings([]);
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

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">
          Dashboard 🚀 <span className="text-sm text-purple-400 ml-2">ALPHA</span>
        </h1>

        <Link
          href="/upload"
          className="bg-purple-600 px-4 py-2 rounded-lg hover:bg-purple-700 transition"
        >
          + Upload Meeting
        </Link>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="bg-gray-900 p-4 rounded-xl">
          <p className="text-gray-400 text-sm">Total Meetings</p>
          <p className="text-xl font-bold">{meetings.length}</p>
        </div>

        <div className="bg-gray-900 p-4 rounded-xl">
          <p className="text-gray-400 text-sm">This Month</p>
          <p className="text-xl font-bold">--</p>
        </div>

        <div className="bg-gray-900 p-4 rounded-xl">
          <p className="text-gray-400 text-sm">AI Accuracy</p>
          <p className="text-xl font-bold">98%</p>
        </div>

        <div className="bg-gray-900 p-4 rounded-xl">
          <p className="text-gray-400 text-sm">Plan</p>
          <p className="text-xl font-bold text-purple-400">Free</p>
        </div>
      </div>

      {/* MEETINGS */}
      {meetings.length === 0 ? (
        <div className="bg-gray-900 p-6 rounded-xl text-center text-gray-400">
          No meetings yet. Upload your first meeting 🚀
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {meetings.map((meeting) => (
            <Link
              key={meeting.id}
              href={`/meeting/${meeting.id}`}
              className="bg-gray-900 p-6 rounded-xl hover:bg-gray-800 transition shadow-lg border border-gray-800"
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

      {/* UPGRADE */}
      <div className="mt-12 bg-gradient-to-r from-purple-600 to-blue-600 p-6 rounded-xl">
        <h3 className="text-lg font-bold mb-2">Upgrade to Pro</h3>
        <p className="text-sm mb-4 text-gray-200">
          Unlimited meetings, better AI, advanced features
        </p>

        <button className="bg-white text-black px-4 py-2 rounded-lg">
          Upgrade Now
        </button>
      </div>

    </main>
  );
}