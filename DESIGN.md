# Design Document: The Pulse

## 1. Overview
The Pulse is a real-time creator dashboard that demonstrates high-performance data fetching patterns using Next.js and TanStack Query.

## 2. Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Components:** shadcn/ui (Radix UI)
- **State Management:** TanStack Query v5
- **Icons:** Lucide React

## 3. Core Features & Implementation
- **Stale-While-Revalidate (SWR):** Handled natively by TanStack Query's caching mechanism.
- **Optimistic Updates:** Using `onMutate`, `onError`, and `onSettled` in `useMutation` for the "Follow" button.
- **Cache Invalidation:** A "Refresh Feed" button triggering `queryClient.invalidateQueries`.
- **Prefetching:** `queryClient.prefetchQuery` triggered on `onMouseEnter` of creator cards.
- **Window Focus Refetch:** Default TanStack Query behavior (`refetchOnWindowFocus: true`).
- **Mock API:** A Next.js API route (`/api/creators`) with artificial 1s latency.

## 4. UI/UX Design
- **Dashboard Layout:** A clean grid of "Creator Cards".
- **Creator Card:**
  - Avatar (Placeholder/Initials)
  - Name & Handle
  - Stats: Followers, Recent Posts
  - Follow/Unfollow Button (with loading and optimistic states)
- **Visual Feedback:** 
  - Loading skeletons for initial load.
  - Toast notifications for success/failure.
  - Smooth transitions for state changes.

## 5. Security & Edge Cases
- **Idempotency:** Ensure "Follow" actions don't cause duplicate state issues if clicked rapidly (client-side debouncing).
- **Error Handling:** Graceful rollback on API failure to prevent UI/API desync.
- **Rate Limiting:** Mock implementation on the server to simulate real-world constraints.
- **Empty States:** Handling scenarios where no creators are found.

## 6. Project Structure
```text
src/
├── app/
│   ├── api/creators/   # Mock backend
│   ├── layout.tsx      # QueryProvider setup
│   └── page.tsx        # Dashboard
├── components/
│   ├── CreatorCard.tsx
│   ├── Feed.tsx
│   └── ui/             # shadcn components
├── hooks/
│   └── useCreators.ts  # TanStack Query logic
└── lib/
    └── utils.ts
```
