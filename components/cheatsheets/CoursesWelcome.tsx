"use client";

import Image from "next/image";
import { useAuth } from "@/components/AuthProvider";

/** Small greeting shown in the Courses hero for signed-in users. */
export default function CoursesWelcome() {
  const { user, loading } = useAuth();
  if (loading || !user) return null;

  const name = user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "there";
  const firstName = name.split(" ")[0];
  const avatarUrl = user.user_metadata?.avatar_url ?? null;
  const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  const createdAt = user.created_at ? new Date(user.created_at).getTime() : 0;
  const lastSignIn = user.last_sign_in_at ? new Date(user.last_sign_in_at).getTime() : 0;
  const isNewUser = lastSignIn - createdAt < 5 * 60 * 1000;

  return (
    <div className="mb-5 flex items-center gap-3">
      {avatarUrl ? (
        <Image src={avatarUrl} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white/20" />
      ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-bold text-white ring-2 ring-white/20">
          {initials}
        </div>
      )}
      <p className="text-sm text-blue-100/90">
        <span className="font-semibold text-white">{isNewUser ? `Welcome, ${firstName}` : `Welcome back, ${firstName}`}</span>
        <span className="block text-blue-200/70">{isNewUser ? "Start your learning journey today" : "Pick up where you left off"}</span>
      </p>
    </div>
  );
}
