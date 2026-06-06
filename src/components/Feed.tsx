"use client";

import { useCreators } from "@/hooks/useCreators";
import CreatorCard from "./CreatorCard";
import CreatorModal from "./CreatorModal";
import { RefreshCw, AlertCircle } from "lucide-react";
import { useState } from "react";
import { Creator } from "@/types";

export default function Feed() {
  const { creators, isLoading, error, isRefetching, followMutation, prefetchCreator, refreshFeed, logout } = useCreators();
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-[280px] bg-slate-100 rounded-xl border border-slate-200" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-red-50 rounded-xl border border-red-100 text-red-600">
        <AlertCircle className="w-12 h-12 mb-4" />
        <h3 className="text-xl font-bold">Something went wrong</h3>
        <p className="text-red-500 mb-6">{(error as Error).message}</p>
        <button
          onClick={refreshFeed}
          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Trending Creators</h2>
        <div className="flex items-center gap-4">
          <button
            onClick={refreshFeed}
            disabled={isRefetching}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-indigo-600 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefetching ? "animate-spin" : ""}`} />
            {isRefetching ? "Updating..." : "Refresh Feed"}
          </button>
          <button
            onClick={() => {
              const confirmLogout = window.confirm("Are you sure you want to logout? This will clear all cached data.");
              if (confirmLogout) {
                logout();
                alert("Cache cleared successfully!");
              }
            }}
            className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {creators?.map((creator) => (
          <CreatorCard
            key={creator.id}
            creator={creator}
            onFollow={(id, action) => followMutation.mutate({ id, action })}
            onHover={prefetchCreator}
            onClick={() => setSelectedCreator(creator)}
            isMutating={followMutation.isPending && followMutation.variables?.id === creator.id}
          />
        ))}
      </div>

      <CreatorModal
        creator={selectedCreator}
        onClose={() => setSelectedCreator(null)}
      />
    </div>
  );
}
