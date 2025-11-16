// components/BookingModal.tsx
"use client";
import React from "react";
import Modal from "./ui/Modal";
import Input from "./ui/Input";
import Button from "./ui/Button";
import LoadingSpinner from "./LoadingSpinner";
import { useRouter } from "next/navigation";
import { useToasts, ToastList } from "./ui/Toast";

type Props = {
  doctorId: string;
  doctorName?: string;
  open: boolean;
  onClose(): void;
};

export default function BookingModal({
  doctorId,
  doctorName,
  open,
  onClose,
}: Props) {
  const router = useRouter();
  const { toasts, push } = useToasts();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [datetime, setDatetime] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(
        `${window.location.origin}/api/appointments/book`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            doctorId,
            patientName: name,
            patientEmail: email,
            datetime,
          }),
        }
      );

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const t = await res.text();
        push({ kind: "error", message: `Server error: non-json response` });
        console.error("Non JSON response:", t);
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        push({ kind: "error", message: data?.error || "Booking failed" });
        setLoading(false);
        return;
      }
      const appointmentId =
        data?.appointment?._id || data?.appointment?.id || data?.id;
      push({ kind: "success", message: "Booked — redirecting..." });
      onClose();
      router.push(`/appointments/success?id=${appointmentId}`);
    } catch (err: any) {
      push({ kind: "error", message: String(err) || "Network error" });
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={`Book with ${doctorName || "Doctor"}`}
        size='sm'
      >
        <form onSubmit={onSubmit} className='space-y-4'>
          <Input
            label='Your name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label='Email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            type='email'
          />
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Date & time
            </label>
            <input
              type='datetime-local'
              required
              value={datetime}
              onChange={(e) => setDatetime(e.target.value)}
              className='w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-indigo-300'
            />
          </div>
          <div className='flex justify-end items-center gap-2'>
            <Button variant='ghost' type='button' onClick={onClose}>
              Cancel
            </Button>
            <Button type='submit' variant='primary' disabled={loading}>
              {loading ? (
                <span className='flex items-center gap-2'>
                  <LoadingSpinner size={16} /> Booking...
                </span>
              ) : (
                "Book Appointment"
              )}
            </Button>
          </div>
        </form>
      </Modal>
      <ToastList toasts={toasts} />
    </>
  );
}
