"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useParams, useRouter } from "next/navigation";
import jsPDF from "jspdf";
import AIChat from "@/components/AIChat";

export default function MeetingDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [meeting, setMeeting] = useState<any>(null);

  useEffect(() => {
    const loadMeeting = async () => {
      // 🔒 AUTH CHECK
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.push("/"); // 👉 zurück zur Landing Page
        return;
      }

      // 📥 MEETING LADEN
      const { data: meetingData, error } = await supabase
        .from("meetings")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.error(error);
      } else {
        setMeeting(meetingData);
      }
    };

    if (id) loadMeeting();
  }, [id, router]);

  // 🟥 DELETE
  const handleDelete = async () => {
    const confirmDelete = confirm("Delete this meeting?");
    if (!confirmDelete) return;

    const { error } = await supabase
      .from("meetings")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      alert("Delete failed");
    } else {
      router.push("/dashboard");
    }
  };

  // 📋 COPY
  const handleCopy = () => {
    if (!meeting) return;

    const text = `
MEETING DETAILS

Protocol:
${meeting.protocol}

Summary:
${meeting.summary}

Action Items:
${meeting.actions?.join("\n")}

Transcript:
${meeting.transcript}
    `;

    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  // 📄 PDF
  const handlePDF = () => {
    if (!meeting) return;

    const doc = new jsPDF();

    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - margin * 2;

    let y = 25;

    // HEADER
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Meeting Notes", margin, y);

    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(120);

    const date = new Date(meeting.created_at).toLocaleString();
    doc.text(date, margin, y);

    y += 10;

    doc.setDrawColor(200);
    doc.line(margin, y, pageWidth - margin, y);

    y += 10;

    const addSection = (title: string, content: string) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(0);

      doc.text(title, margin, y);
      y += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);

      const lines = doc.splitTextToSize(content || "-", maxWidth);
      doc.text(lines, margin, y);

      y += lines.length * 6 + 8;
    };

    const addList = (title: string, items: string[]) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);

      doc.text(title, margin, y);
      y += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);

      if (!items || items.length === 0) {
        doc.text("-", margin, y);
        y += 10;
        return;
      }

      items.forEach((item) => {
        const lines = doc.splitTextToSize("• " + item, maxWidth);
        doc.text(lines, margin, y);
        y += lines.length * 6;
      });

      y += 8;
    };

    addSection("Protocol", meeting.protocol);
    addSection("Summary", meeting.summary);
    addList("Action Items", meeting.actions);
    addSection("Transcript", meeting.transcript);

    doc.setFontSize(9);
    doc.setTextColor(150);

    doc.text(
      "AI-generated content. Please verify important details.",
      margin,
      pageHeight - 10
    );

    doc.save(`meeting-${new Date().getTime()}.pdf`);
  };

  if (!meeting)
    return <p className="text-white p-6">Loading...</p>;

  return (
    <main className="min-h-screen bg-gray-950 text-white flex justify-center p-6">
      <div className="w-full max-w-3xl bg-gray-900 p-8 rounded-2xl shadow-xl">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Meeting Details</h1>

          <button
            onClick={handleDelete}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>

        {/* DATE */}
        <p className="text-gray-400 mb-6">
          {new Date(meeting.created_at).toLocaleString()}
        </p>

        {/* BUTTONS */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={handlePDF}
            className="bg-green-600 px-4 py-2 rounded hover:bg-green-700"
          >
            Download PDF
          </button>

          <button
            onClick={handleCopy}
            className="bg-gray-700 px-4 py-2 rounded hover:bg-gray-600"
          >
            Copy
          </button>
        </div>

        {/* CONTENT */}
        <h2 className="text-lg font-semibold mb-2">Protocol</h2>
        <p className="mb-6 whitespace-pre-line">{meeting.protocol}</p>

        <h2 className="text-lg font-semibold mb-2">Summary</h2>
        <p className="mb-6">{meeting.summary}</p>

        <h3 className="text-lg font-semibold mb-2">Action Items</h3>
        <ul className="list-disc list-inside mb-6">
          {meeting.actions?.map((a: string, i: number) => (
            <li key={i}>{a}</li>
          ))}
        </ul>

        <h3 className="text-lg font-semibold mb-2">Transcript</h3>
        <p className="mb-6 text-gray-300 whitespace-pre-line">
          {meeting.transcript}
        </p>

        <p className="text-xs text-gray-400 mb-6">
          ⚠️ This content was generated by AI. Please verify important details.
        </p>

        {/* 🔥 AI CHAT */}
        <AIChat meetingId={id as string} />

      </div>
    </main>
  );
}