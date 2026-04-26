"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true); // 🔥 neu
  const router = useRouter();

  useEffect(() => {
    // 🔹 Initial User laden
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      setLoading(false); // 🔥 wichtig
    };

    getUser();

    // 🔥 Auth Listener → sofortige Updates bei Login/Logout
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/"); // bleibt wie bei dir
  };

  // 🔥 verhindert flackern / falschen Zustand
  if (loading) {
    return (
      <nav className="flex justify-between items-center p-4 bg-gray-900 text-gray-400">
        <span>AI Meeting Notes</span>
        <span>Loading...</span>
      </nav>
    );
  }

  return (
    <nav className="flex justify-between items-center p-4 bg-gray-900 text-white">
      <Link href="/">AI Meeting Notes</Link>

      <div className="flex gap-4 items-center">
        <Link href="/upload">Upload</Link>
        <Link href="/dashboard">Dashboard</Link>

        {user ? (
          <button
            onClick={handleLogout}
            className="bg-red-600 px-3 py-1 rounded hover:bg-red-700"
          >
            Logout
          </button>
        ) : (
          <Link
            href="/login"
            className="bg-blue-600 px-3 py-1 rounded hover:bg-blue-700"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}