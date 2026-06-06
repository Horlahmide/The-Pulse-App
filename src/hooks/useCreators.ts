import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Creator } from "@/types";
import { toast } from "sonner";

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

      // Calculate the optimistic value
      const optimisticData = previousCreators?.map((c) =>
        c.id === id
          ? {
              ...c,
              isFollowing: action === "follow",
              baseFollowers: action === "follow" ? c.baseFollowers + 1 : c.baseFollowers - 1,
              followers: action === "follow" ? (c.baseFollowers + 1) + c.pulseOffset : (c.baseFollowers - 1) + c.pulseOffset,
            }
          : c
      );

      // Optimistically update to the new value
      queryClient.setQueryData<Creator[]>(["creators"], optimisticData);

      // Return context with the snapshotted value AND the optimistic value
      return { previousCreators, optimisticData };
    },
    // If the mutation fails, use the context to roll back
    onError: (err, variables, context) => {
      toast.error(`Failed to ${variables.action} creator. Please try again.`);

      if (context?.previousCreators) {
        const currentData = queryClient.getQueryData<Creator[]>(["creators"]);

        // Only rollback if the data in the cache is still the optimistic data we set.
        // If it's different, it means a background refetch or another mutation
        // has already updated the cache, so we shouldn't overwrite it with a stale snapshot.
        if (JSON.stringify(currentData) === JSON.stringify(context.optimisticData)) {
          queryClient.setQueryData(["creators"], context.previousCreators);
        }
      }
    },
    // Always refetch after error or success to ensure we are in sync with the server
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["creators"] });
      if (variables?.id) {
        queryClient.invalidateQueries({ queryKey: ["creator", variables.id] });
      }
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
    logout: () => queryClient.clear(),
  };
};

export const useCreator = (id: string | null) => {
  return useQuery<Creator>({
    queryKey: ["creator", id],
    queryFn: async () => {
      const res = await fetch(`/api/creators/${id}`);
      if (!res.ok) throw new Error("Failed to fetch creator details");
      return res.json();
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};
