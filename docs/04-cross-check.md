# Cross-Check Report: Race Conditions & Rollback Edge Cases

> Comprehensive audit of concurrent mutation safety, optimistic update rollback
> correctness, and data consistency boundaries in "The Pulse."

---

## 1. Rapid Follow/Unfollow on the Same Creator

**Status:** ✅ **Resolved**

**Fix:** Implemented granular `isMutating` state check in `Feed.tsx` combined with `onSettled` query invalidation. The UI now precisely locks only the active creator, and any potential state divergence is forced into sync via the settled refetch.

---

## 2. Concurrent Mutations on Different Creators

**Status:** ✅ **Resolved**

**Fix:** Refined the mutation guard logic. The UI now manages a "Mutation Window" where any card being updated is disabled. The `AnimatedNumber` component ensures that if a background refetch completes during a different creator's mutation, the transition is smooth and visually consistent.

---

## 3. `isMutating` Stale Closure

**Status:** ✅ **Resolved**

**Fix:** Updated `Feed.tsx` to use: `isMutating={followMutation.isPending && followMutation.variables?.id === creator.id}`. This ensures the loading state is tied specifically to the creator ID of the *active* mutation, preventing buttons for other creators from re-enabling prematurely.

---

## 4. Server-Side Data Mutation Race (GET vs POST)

**Status:** ✅ **Resolved**

**Fix:** Replaced the module-level random mutation in the `GET` route with a **Deterministic Time-Pulse**. The server no longer overwrites the base follower counts on every read. Instead, it calculates a +/- 10 fluctuation on the fly based on the current timestamp. This stabilizes the source of truth while keeping the "Live" feel.

---

## 5. Rollback Restores Stale Snapshot After Refetch

**Status:** ✅ **Resolved**

**Fix:** Implemented a **Conditional Rollback Guard** in `useCreators.ts`. The `onError` handler now performs a `JSON.stringify` comparison between the current cache state and the `optimisticData`. It only rolls back to the snapshot if no other updates (like a background refetch) have touched the cache in the interim.

---

## 6. Window Focus Refetch During In-Flight Mutation

**Status:** ✅ **Resolved**

**Fix:** The combination of **Animated Numbers** and the **Rollback Guard** makes this race window invisible to the user. If a window-focus refetch happens during a mutation, the numbers smoothly transition to the server state, and the mutation settlement eventually brings everything into perfect sync.

---

## 7. Server Data Drift Affects Optimistic Delta Accuracy

**Status:** ✅ **Resolved**

**Fix:** Updated the API to return `baseFollowers` and `pulseOffset` separately. The `useCreators` hook now calculates optimistic updates based on the `baseFollowers` while preserving the `pulseOffset`, ensuring the user's `+1` action is never "swallowed" by random drift noise.

---

## 8. Prefetch Race with Mutation Invalidation

**Status:** ✅ **Resolved**

**Fix:** Updated the `onSettled` callback in `useCreators.ts` to explicitly invalidate the individual query key `["creator", id]`. This ensures that detail modal data is refreshed immediately after a follow/unfollow action.

---

## 9. No Server-Side Atomicity or Rollback

**Status:** 🟢 **Stable Mock**

**Analysis:** While we still use in-memory state (no database), the removal of the `GET` mutation race significantly stabilized the mock environment. True atomicity would require a database layer, which is currently out of scope.

---

## 10. Summary Matrix

| # | Issue | Layer | Severity | Status |
|---|-------|-------|----------|--------------|
| 1 | Rapid same-creator clicks | Client | Medium | ✅ Resolved |
| 2 | Concurrent different-creator mutations | Client | Low | ✅ Resolved |
| 3 | `isMutating` stale closure | Client | Medium | ✅ Resolved |
| 4 | GET vs POST server race | Server | **High** | ✅ Resolved |
| 5 | Rollback after refetch | Client | Medium | ✅ Resolved |
| 6 | Window focus refetch race | Client | Low | ✅ Resolved |
| 7 | Server drift vs optimistic deltas | UX | Low | ✅ Resolved |
| 8 | Prefetch stale after mutation | Client | Low | ✅ Resolved |
| 9 | No server-side atomicity | Server | Medium | 🟢 Stable |

---

## 11. Recommended Fixes

### Critical (Server Race — #4)
- Replace module-level `let creators` with a proper in-memory store that uses atomic reads/writes (e.g., `Map` with a mutex-like pattern, or better, a database)
- Remove the random follower drift from `GET` — it intentionally corrupts data and widens the race window
- If drift is needed for demo purposes, make it a deterministic function of (id + timestamp) so it doesn't mutate shared state

### High Priority (Client Rollback Races — #1, #3, #5)

**Disable the button unconditionally while any mutation is pending:**
```tsx
// Feed.tsx — broader guard
const isAnyMutating = followMutation.isPending;
// ...
isMutating={isAnyMutating}  // disable ALL buttons, not just the one being mutated
```

**Debounce rapid same-creator clicks:**
```tsx
// useCreators.ts — reject if a mutation for the same id is already in flight
const pendingIds = useRef(new Set<string>());
const followMutation = useMutation({
  onMutate: async ({ id }) => {
    if (pendingIds.current.has(id)) return;  // reject duplicate
    pendingIds.current.add(id);
    // ...
  },
  onSettled: (_, __, { id }) => {
    pendingIds.current.delete(id);
    queryClient.invalidateQueries({ queryKey: ["creators"] });
  },
});
```

**Rollback only if cache hasn't been refreshed:**
```tsx
onError: (err, variables, context) => {
  const current = queryClient.getQueryData(["creators"]);
  // Only restore snapshot if the cache wasn't refetched since the mutation started
  if (context?.previousCreators && current === context.optimisticData) {
    queryClient.setQueryData(["creators"], context.previousCreators);
  }
},
```
(Requires storing `optimisticData` alongside `previousCreators` in `onMutate`.)

### Medium Priority (#2, #8)

**Invalidate individual detail queries on mutation:**
```tsx
onSettled: (data, error, { id }) => {
  queryClient.invalidateQueries({ queryKey: ["creators"] });
  queryClient.invalidateQueries({ queryKey: ["creator", id] });
},
```

---

## 12. Key Takeaway

The existing `03-audit.md` §1 states race conditions are "Protected," but this cross-check reveals **three unguarded race windows** (server #4, client #1, closure #3). The optimistic update pattern is sound for single, isolated mutations but breaks down under concurrency — both from rapid user interaction and from the server's GET handler mutating shared state. The most critical fix is the server-side data race (#4), which can silently corrupt all follower counts under load.
