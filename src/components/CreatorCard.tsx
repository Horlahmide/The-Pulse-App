"use client";

import { Creator } from "@/types";
import { UserPlus, UserMinus, RefreshCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import AnimatedNumber from "./AnimatedNumber";

interface CreatorCardProps {
  creator: Creator;
  onFollow: (id: string, action: "follow" | "unfollow") => void;
  onHover: (id: string) => void;
  onClick: () => void;
  isMutating: boolean;
}

export default function CreatorCard({ creator, onFollow, onHover, onClick, isMutating }: CreatorCardProps) {
  const prefetchTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    // 150ms debounce to prevent "Hover Storms"
    prefetchTimerRef.current = setTimeout(() => {
      onHover(creator.id);
    }, 150);
  };

  const handleMouseLeave = () => {
    if (prefetchTimerRef.current) {
      clearTimeout(prefetchTimerRef.current);
      prefetchTimerRef.current = null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col gap-4 transition-all hover:shadow-md cursor-pointer group"
    >
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-slate-100 bg-slate-50 flex-shrink-0 relative group-hover:border-indigo-100 transition-colors">
          <Image
            src={creator.avatar}
            alt={creator.name}
            width={128}
            height={128}
            quality={90}
            className="object-cover w-full h-full"
            priority={creator.id === "1" || creator.id === "2"}
          />
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-slate-900 text-lg truncate group-hover:text-indigo-600 transition-colors">{creator.name}</h3>
          <p className="text-slate-500 text-sm truncate">{creator.handle}</p>
          {creator.lastUpdated && (
            <p className="text-[10px] text-slate-400 font-mono mt-1">
              Synced: {creator.lastUpdated}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-100">
        <div className="text-center">
          <p className="text-slate-400 text-xs uppercase font-semibold tracking-wider">Followers</p>
          <AnimatedNumber value={creator.followers} className="font-bold text-slate-900" />
        </div>
        <div className="text-center">
          <p className="text-slate-400 text-xs uppercase font-semibold tracking-wider">Posts</p>
          <p className="font-bold text-slate-900">{creator.posts}</p>
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation(); // Prevent opening modal when clicking follow
          onFollow(creator.id, creator.isFollowing ? "unfollow" : "follow");
        }}
        disabled={isMutating}
        className={cn(
          "w-full py-2.5 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70",
          creator.isFollowing
            ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
            : "bg-indigo-600 text-white hover:bg-indigo-700"
        )}
      >
        {isMutating ? (
          <RefreshCcw className="w-4 h-4 animate-spin" />
        ) : creator.isFollowing ? (
          <>
            <UserMinus className="w-4 h-4" />
            Unfollow
          </>
        ) : (
          <>
            <UserPlus className="w-4 h-4" />
            Follow
          </>
        )}
      </button>
    </motion.div>
  );
}
