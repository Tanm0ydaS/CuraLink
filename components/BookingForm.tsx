"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

type Props = { doctorId: string; doctorName?: string };
export default function BookingForm({ doctorId, doctorName }: Props) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [datetime, setDatetime] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    message?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const endpoint = `${window.location.origin}/api/appointments/book`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          patientName: name,
          patientEmail: email,
          datetime,
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const text = await res.text().catch(() => "");
        console.error("Non-JSON response:", text.slice(0, 1000));
        setResult({
          ok: false,
          message: `Server returned non-JSON response (status ${res.status}). See console.`,
        });
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setResult({ ok: false, message: data?.error || "Booking failed" });
        setLoading(false);
        return;
      }
      const appointmentId =
        data?.appointment?._id || data?.appointment?.id || data?.id;
      if (appointmentId) {
        router.push(`/appointments/success?id=${appointmentId}`);
        return;
      }
      setResult({ ok: true, message: "Appointment booked" });
    } catch (err: any) {
      console.error("Booking error", err);
      setResult({ ok: false, message: String(err) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='p-4 border rounded bg-white'>
      <h2 className='text-lg font-medium mb-3'>
        Book an appointment with {doctorName}
      </h2>
      <form onSubmit={handleSubmit} className='space-y-3'>
        <div>
          <label className='block text-sm'>Your name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className='w-full p-2 border rounded'
          />
        </div>
        <div>
          <label className='block text-sm'>Email</label>
          <input
            value={email}
            type='email'
            onChange={(e) => setEmail(e.target.value)}
            required
            className='w-full p-2 border rounded'
          />
        </div>
        <div>
          <label className='block text-sm'>Date & time</label>
          <input
            value={datetime}
            type='datetime-local'
            onChange={(e) => setDatetime(e.target.value)}
            required
            className='w-full p-2 border rounded'
          />
        </div>
        <div className='flex gap-2'>
          <button
            type='submit'
            disabled={loading}
            className='px-3 py-2 bg-blue-600 text-white rounded'
          >
            {loading ? "Booking..." : "Book Appointment"}
          </button>
        </div>
        {result && (
          <div
            className={`mt-2 p-2 rounded ${result.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
          >
            {result.message}
          </div>
        )}
      </form>
    </div>
  );
}
