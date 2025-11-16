// app/doctor/notes/[id]/page.tsx
import InsightPanel from "@/components/InsightPanel";
import { connectDB } from "@/lib/db";
import Note from "@/models/Note"; // adapt to your note model path
import NavBar from "@/components/NavBar";

type Props = { params: { id: string } };

export default async function NotePage({ params }: Props) {
  await connectDB();
  const noteDoc = await Note.findById(params.id).lean();
  const noteText = noteDoc?.text || "";

  return (
    <>
      <NavBar />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl mb-4">Consultation Note</h1>
        <div className="mb-6 p-4 border rounded bg-white">
          <pre className="whitespace-pre-wrap">{noteText}</pre>
        </div>

        <InsightPanel consultationNoteId={params.id} initialNote={noteText} />
      </div>
    </>
  );
}
