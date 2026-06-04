import { NextResponse } from "next/server";

const creators = [
  {
    id: "1",
    bio: "Tech enthusiast and software engineer with a passion for building scalable systems.",
    location: "San Francisco, CA",
    joined: "2021",
  },
  {
    id: "2",
    bio: "Visual artist and creative director specializing in digital landscapes.",
    location: "New York, NY",
    joined: "2020",
  },
  {
    id: "3",
    bio: "Full-stack developer and open-source contributor. I love React and TypeScript.",
    location: "London, UK",
    joined: "2022",
  },
  {
    id: "4",
    bio: "Traditional painter turned digital illustrator. Exploring the boundaries of AI art.",
    location: "Rome, Italy",
    joined: "2019",
  },
  {
    id: "5",
    bio: "Fitness coach and wellness advocate. Helping you live your best life.",
    location: "Austin, TX",
    joined: "2023",
  },
  {
    id: "6",
    bio: "Travel photographer and storyteller. Capturing the beauty of the world.",
    location: "Singapore",
    joined: "2018",
  },
];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // Artificial delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  const creator = creators.find((c) => c.id === id);

  if (!creator) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(creator);
}
