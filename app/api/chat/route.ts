import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createServerSupabase } from "@/lib/supabase-server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();

    const { messages, meetingId } = await req.json();

    if (!messages || !meetingId) {
      return NextResponse.json(
        { error: "Missing data" },
        { status: 400 }
      );
    }

    // 🔐 USER CHECK (wegen RLS sinnvoll)
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    // 📥 Meeting laden (RLS greift hier automatisch)
    const { data: meeting, error } = await supabase
      .from("meetings")
      .select("transcript, protocol, summary, actions")
      .eq("id", meetingId)
      .single();

    if (error || !meeting) {
      return NextResponse.json(
        { error: "Meeting not found" },
        { status: 404 }
      );
    }

    // 🤖 AI Chat mit Memory + Kontext
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: `
You are a professional AI meeting assistant.

Rules:
- Answer ONLY based on the meeting content
- If something is unclear → say it
- Be structured, clear and helpful
- Think like ChatGPT

Language:
- ALWAYS respond in the same language as the user

Style:
- Use bullet points if helpful
- Highlight important insights
          `,
        },

        // 🔥 Meeting Kontext (sehr wichtig)
        {
          role: "system",
          content: `
MEETING CONTEXT:

Protocol:
${meeting.protocol}

Summary:
${meeting.summary}

Actions:
${JSON.stringify(meeting.actions)}

Transcript:
${meeting.transcript}
          `,
        },

        // 🔥 GANZER CHAT VERLAUF
        ...messages,
      ],
    });

    const reply =
      completion.choices[0].message.content || "No response";

    return NextResponse.json({ reply });

  } catch (err) {
    console.error("CHAT ERROR:", err);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}