"use client";

import { useCreator } from "@/hooks/useCreators";
import { Creator } from "@/types";
import { X, MapPin, Calendar, Info, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import AnimatedNumber from "./AnimatedNumber";

interface CreatorModalProps {
  creator: Creator | null;
  onClose: () => void;
}

export default function CreatorModal({ creator, onClose }: CreatorModalProps) {
  const { data: details, isLoading } = useCreator(creator?.id || null);

  if (!creator) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden relative"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header/Cover Image Placeholder */}
          <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600" />

          {/* Content */}
          <div className="px-8 pb-8">
            <div className="relative -mt-12 mb-6">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-white bg-slate-50 shadow-lg relative">
                <Image
                  src={creator.avatar}
                  alt={creator.name}
                  width={96}
                  height={96}
                  className="object-cover w-full h-full"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{creator.name}</h2>
                <p className="text-indigo-600 font-medium">{creator.handle}</p>
              </div>

              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <p className="text-sm">Loading details...</p>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-slate-400 mt-0.5" />
                    <p className="text-slate-600 leading-relaxed">{details?.bio}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                      <MapPin className="w-4 h-4" />
                      {details?.location}
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                      <Calendar className="w-4 h-4" />
                      Joined {details?.joined}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex items-center justify-around text-center">
                    <div>
                      <AnimatedNumber value={creator.followers} className="text-2xl font-bold text-slate-900" />
                      <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Followers</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{creator.posts}</p>
                      <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Posts</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
