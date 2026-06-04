import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Creator } from "@/types";

export const useCreators = () => {
  const queryClient = useQueryClient();

  // Fetch creators
  const { data: creators, isLoading, error, isRefetching } = useQuery<Creator[]>({
    queryKey: ["creators"],
    queryFn: async () => {
      const res = await fetch("/api/creators");
      if (!res.ok) throw new Error("Failed to fetch creators");
      return res.json();
    },
  });

  // Follow/Unfollow mutation with optimistic updates
  const followMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "follow" | "unfollow" }) => {
      const res = await fetch("/api/creators", {
        method: "POST",
        body: JSON.stringify({ id, action }),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Mutation failed");
      return res.json();
    },
    // Optimistic Update
    onMutate: async ({ id, action }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["creators"] });

      // Snapshot the previous value
      const previousCreators = queryClient.getQueryData<Creator[]>(["creators"]);

      // Optimistically update to the new value
      queryClient.setQueryData<Creator[]>(["creators"], (old) =>
        old?.map((c) =>
          c.id === id
            ? {
                ...c,
                isFollowing: action === "follow",
                followers: action === "follow" ? c.followers + 1 : c.followers - 1,
              }
            : c
        )
      );

      // Return context with the snapshotted value
      return { previousCreators };
    },
    // If the mutation fails, use the context to roll back
    onError: (err, variables, context) => {
      if (context?.previousCreators) {
        queryClient.setQueryData(["creators"], context.previousCreators);
      }
    },
    // Always refetch after error or success to ensure we are in sync with the server
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["creators"] });
    },
  });

  // Prefetching function
  const prefetchCreator = (id: string) => {
    queryClient.prefetchQuery({
      queryKey: ["creator", id],
      queryFn: async () => {
        const res = await fetch(`/api/creators/${id}`);
        if (!res.ok) throw new Error("Failed to prefetch creator");
        return res.json();
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  return {
    creators,
    isLoading,
    error,
    isRefetching,
    followMutation,
    prefetchCreator,
    refreshFeed: () => queryClient.invalidateQueries({ queryKey: ["creators"] }),
  };
};
