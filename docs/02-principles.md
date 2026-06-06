# Architectural Principles: The Pulse 🏛️

This document maps our code to fundamental software engineering and caching principles.

---

## 1. Cache Invalidation: The "Hard Problem" 🧹
**Definition:** Knowing exactly *when* to throw away old data is one of the hardest problems in computer science. If you invalidate too often, the app is slow; if you don't do it enough, the user sees "lies."

**Exact Lines (src/hooks/useCreators.ts):**
```typescript
onSettled: () => {
  // We explicitly tell the app: "The server has changed, 
  // so the current cache is now trash. Go get the fresh truth."
  queryClient.invalidateQueries({ queryKey: ["creators"] });
},
```

---

## 2. Single Source of Truth (SSOT) 📍
**Definition:** There should only be one place where the "real" data lives. In our app, the Server is the Boss. The Browser's cache is just a temporary copy.

**Exact Lines (src/app/api/creators/route.ts):**
```typescript
// This variable is the ONLY place where the true 
// follower counts and follow-states are stored.
let creators = [
  { id: "1", name: "Alex Rivera", ... },
  // ... rest of the master list
];
```

---

## 3. Optimistic UI as a Trust Contract 🤝
**Definition:** The UI "trusts" that the server will succeed, so it updates immediately. It’s a contract: "I'll show the change now, but if you (the server) break your promise, I have to undo it."

**Exact Lines (src/hooks/useCreators.ts):**
```typescript
// The "Trust" part (onMutate)
queryClient.setQueryData(["creators"], (old) =>
  old?.map((c) => c.id === id ? { ...c, isFollowing: action === "follow" } : c)
);

// The "Contract Enforcement" part (onError / Rollback)
onError: (err, variables, context) => {
  if (context?.previousCreators) {
    queryClient.setQueryData(["creators"], context.previousCreators);
  }
},
```

---

## 4. Stale-While-Revalidate (SWR) Strategy 🔄
**Definition:** Always show "something" immediately (Stale), even if it's old, while fetching the new data (Revalidate) in the background. It prioritizes perceived speed over perfect freshness.

**Exact Lines (src/components/Providers.tsx):**
```typescript
const [queryClient] = useState(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          // Data stays "Fresh" for 1 minute. 
          // After that, it is "Stale" but still visible.
          staleTime: 60 * 1000, 
          refetchOnWindowFocus: true,
        },
      },
    })
);
```

---

## 5. Summary Table

| Principle | Implementation | Purpose |
| :--- | :--- | :--- |
| **Cache Invalidation** | `invalidateQueries` | Keeps the UI from staying "stale" forever. |
| **SSOT** | Server `creators` variable | Prevents data conflicts between users. |
| **Optimistic UI** | `onMutate` + `onError` | Eliminates perceived latency for the user. |
| **SWR** | `staleTime` + `useQuery` | Provides a "no-spinner" experience. |

**By following these principles, we ensure "The Pulse" is fast, reliable, and consistent.** 🚀
