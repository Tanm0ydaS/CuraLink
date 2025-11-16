// app/search/page.tsx
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export default async function SearchPage({ searchParams }: any) {
  const q = searchParams.q || "";

  await connectDB();

  let results: any[] = [];
  if (q.length >= 2) {
    results = await User.find({
      role: "doctor",
      $or: [
        { name: { $regex: q, $options: "i" } },
        { "profile.specialties": { $regex: q, $options: "i" } },
        { "profile.bio": { $regex: q, $options: "i" } },
        { "profile.location": { $regex: q, $options: "i" } },
      ],
    })
      .select("name profile email")
      .lean();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">
        Search results for: "<span className="text-indigo-600">{q}</span>"
      </h1>

      {results.length === 0 && (
        <p className="text-gray-500">No matching doctors found.</p>
      )}

      <div className="grid gap-4">
        {results.map((doc) => (
          <a
            key={doc._id}
            href={`/doctors/${doc._id}`}
            className="block border rounded-lg p-4 bg-white shadow hover:shadow-md transition"
          >
            <h2 className="text-lg font-semibold">{doc.name}</h2>
            <p className="text-gray-600">{doc.profile?.specialties}</p>
            <p className="text-sm text-gray-500 mt-1">{doc.profile?.location}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
