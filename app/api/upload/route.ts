import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createServerSupabase } from "@/lib/supabase-server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();

    const formData = await req.formData();
    const file = formData.get("file") as File;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    console.log("AUTH USER:", user);

    if (!file) {
      return NextResponse.json(
        { error: "Missing file" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 🎤 Transcription
    const transcription = await openai.audio.transcriptions.create({
      file: new File([buffer], file.name),
      model: "whisper-1",
    });

    const transcript = transcription.text;

    console.log("TRANSCRIPT:", transcript);

    // 🤖 🔥 UPGRADED AI ANALYSE
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: `
You are an elite meeting analyst AI.

Detect the language automatically and ALWAYS respond in the SAME language.

Return STRICT JSON:

{
  "protocol": "STRING",
  "summary": "STRING",
  "actions": ["task"],
  "decisions": ["decision"],
  "owners": ["person: task"],
  "deadlines": ["task: date"],
  "priority": "low | medium | high"
}

--- RULES ---

PROTOCOL:
Structure clearly:

Context:
...

Discussion:
...

Outcome:
...

SUMMARY:
- 2-3 sentences max

ACTIONS:
- Clear, actionable, specific

DECISIONS:
- Only real decisions (not guesses)

OWNERS:
- Format: "Name: responsibility"
- If unknown → skip

DEADLINES:
- Extract if mentioned
- Format: "Task: Date"

PRIORITY:
- high = critical issue / conflict / urgency
- medium = normal work
- low = informational

IMPORTANT:
- KEEP SAME LANGUAGE
- NO nested JSON
- NO explanations outside JSON
          `,
        },
        {
          role: "user",
          content: transcript,
        },
      ],
    });

    let parsed;

    try {
      const raw = completion.choices[0].message.content || "{}";
      console.log("RAW AI:", raw);

      parsed = JSON.parse(raw);
    } catch (err) {
      console.error("❌ JSON PARSE ERROR");
      console.error("RAW:", completion.choices[0].message.content);

      return NextResponse.json(
        { error: "AI returned invalid JSON" },
        { status: 500 }
      );
    }

    const {
      protocol,
      summary,
      actions,
      decisions,
      owners,
      deadlines,
      priority,
    } = parsed;

    console.log("PARSED:", parsed);

    // 💾 SAVE
    if (user) {
      const { error } = await supabase.from("meetings").insert({
        transcript,
        protocol,
        summary,
        actions,
        decisions,
        owners,
        deadlines,
        priority,
        user_id: user.id,
      });

      if (error) {
        console.error("❌ DB ERROR:", error);

        return NextResponse.json(
          { error: "Database insert failed" },
          { status: 500 }
        );
      }

      console.log("✅ Saved to DB");
    } else {
      console.log("⚠️ Guest mode → not saving");
    }

    return NextResponse.json({
      protocol,
      summary,
      actions,
      decisions,
      owners,
      deadlines,
      priority,
    });

  } catch (err) {
    console.error("🔥 SERVER ERROR:", err);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}