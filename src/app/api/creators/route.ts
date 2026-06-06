import { NextResponse } from "next/server";

// Mock database
let creators = [
  {
    id: "1",
    name: "Alex Rivera",
    handle: "@arivera",
    followers: 12500,
    posts: 142,
    isFollowing: false,
    avatar: "/man-photo-1.jpg",
  },
  {
    id: "2",
    name: "Sarah Chen",
    handle: "@schen_creativ",
    followers: 45200,
    posts: 89,
    isFollowing: true,
    avatar: "/Profile-pic-1.jpg",
  },
  {
    id: "3",
    name: "Marcus Thorne",
    handle: "@mthorne_dev",
    followers: 8900,
    posts: 210,
    isFollowing: false,
    avatar: "/Profile-pic-2.jpg",
  },
  {
    id: "4",
    name: "Elena Rossi",
    handle: "@erossi_art",
    followers: 23100,
    posts: 67,
    isFollowing: false,
    avatar: "/Profile-pic-3.jpg",
  },
  {
    id: "5",
    name: "Jordan Smith",
    handle: "@jsmith_fit",
    followers: 15600,
    posts: 124,
    isFollowing: false,
    avatar: "/Profile-pic-4.jpg",
  },
  {
    id: "6",
    name: "Kaitlyn Wu",
    handle: "@kwu_explores",
    followers: 34000,
    posts: 156,
    isFollowing: true,
    avatar: "/square-pic.jpg",
  },
];

export async function GET() {
  // Artificial 1s delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Deterministic "Pulse": fluctuation based on 10-second cycles
  // This feels alive but doesn't "drift" away forever
  const pulseFactor = Math.sin(Date.now() / 2000); // Waves every ~12.5 seconds
  const drift = Math.round(pulseFactor * 10); // +/- 10 fluctuation

  const timestamp = new Date().toLocaleTimeString();
  const data = creators.map((c) => ({
    ...c,
    baseFollowers: c.followers,
    pulseOffset: drift,
    followers: c.followers + drift, // Keeping this for backward compatibility
    lastUpdated: timestamp,
  }));

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const { id, action } = await request.json();

  // Artificial delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Simulate potential failure (10% chance)
  if (Math.random() < 0.1) {
    return NextResponse.json({ error: "Network error" }, { status: 500 });
  }

  creators = creators.map((c) => {
    if (c.id === id) {
      return {
        ...c,
        isFollowing: action === "follow",
        followers: action === "follow" ? c.followers + 1 : c.followers - 1,
      };
    }
    return c;
  });

  return NextResponse.json({ success: true });
}
