'use client';

import { useRouter } from 'next/navigation';

export default function ViewRideButton({ tripId }: { tripId: string }) {
  const router = useRouter();
  return (
    <button
      onClick={() => router.push(`/trip/${tripId}`)}
      className="bg-[#0a3622] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#144a31] transition"
    >
      View ride →
    </button>
  );
}