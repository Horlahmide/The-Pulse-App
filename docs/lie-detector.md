# Caching Lie Detector: The Pulse

An audit of the caching and state synchronization strategies implemented in "The Pulse" dashboard.

## The Five Statements

1.  **Global Freshness**: The application uses `@tanstack/react-query` with a default `staleTime` of 60 seconds configured in the `Providers` component, meaning data in the cache is considered "fresh" for one minute before a background refetch is even considered.
2.  **Strategic Prefetching**: The `prefetchCreator` function in the `useCreators` hook is designed for a "hover-to-preload" pattern and overrides the global default by setting a specific `staleTime` of 5 minutes for individual creator details.
3.  **Selective Invalidation**: To save bandwidth and avoid "double-fetching" after an error, the `followMutation` in `useCreators.ts` is configured to only call `queryClient.invalidateQueries` when the mutation succeeds, skipping it entirely if the server returns a 500 error.
4.  **Automatic Resync**: The `QueryClient` is explicitly configured with `refetchOnWindowFocus: true`, ensuring that if a user leaves the tab and returns later, the "The Pulse" feed automatically synchronizes with the latest follower counts from the server.
5.  **Optimistic Rollbacks**: During a follow/unfollow action, the app performs a manual update to the `["creators"]` query cache before the server responds; if the API route's simulated 10% failure rate kicks in, the `onError` handler restores the previous state using a snapshot saved in `onMutate`.

---

## The Answer

**Statement #3 is the LIE.**

### The Reality
In `src/hooks/useCreators.ts`, the `followMutation` uses the `onSettled` callback to trigger query invalidation:

```typescript
// From src/hooks/useCreators.ts
onSettled: () => {
  queryClient.invalidateQueries({ queryKey: ["creators"] });
},
```

**Why it's a lie**: `onSettled` runs regardless of whether the mutation was successful or resulted in an error. This is a deliberate design choice to ensure that the client's optimistic UI state is always "force-synchronized" with the actual server state after a mutation attempt, especially if a network error (like the simulated 10% failure) caused the optimistic update to diverge from reality.
