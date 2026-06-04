import Feed from "@/components/Feed";
import { Activity } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-indigo-600">
            <Activity className="w-8 h-8 animate-pulse" />
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              The Pulse
            </h1>
          </div>
          <p className="max-w-2xl mx-auto text-xl text-slate-500">
            Real-time trending creator dashboard with advanced state synchronization.
          </p>
        </div>

        {/* Dashboard Feed */}
        <Feed />

        {/* Technical Features Footer */}
        <div className="pt-12 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-indigo-600 font-bold">SWR</p>
            <p className="text-slate-500 text-sm">Instant cache load</p>
          </div>
          <div>
            <p className="text-indigo-600 font-bold">Optimistic</p>
            <p className="text-slate-500 text-sm">Immediate UI updates</p>
          </div>
          <div>
            <p className="text-indigo-600 font-bold">Prefetch</p>
            <p className="text-slate-500 text-sm">Preload on hover</p>
          </div>
          <div>
            <p className="text-indigo-600 font-bold">Focus Sync</p>
            <p className="text-slate-500 text-sm">Refetch on window focus</p>
          </div>
        </div>
      </div>
    </main>
  );
}
