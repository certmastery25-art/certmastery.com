import { NextResponse } from "next/server";
import { z } from "zod";
import { findOwnAttempt } from "@/lib/nse/exams";
import { requireStudentSession } from "@/lib/nse/session";
import { prisma } from "@/lib/prisma";

const schema = z.object({ index: z.number().int().min(0).max(499), bookmarked: z.boolean() });

/**
 * Bookmarks the question at a position in one of the student's own attempts, during the exam or in review.
 * The browser never sees question ids, so it names the question by attempt and position.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { session, response } = await requireStudentSession();
  if (response) return response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid bookmark." }, { status: 400 });
  const { id } = await params;
  const attempt = await findOwnAttempt(id, session.user.id);
  if (!attempt) return NextResponse.json({ error: "Exam not found." }, { status: 404 });
  const item = await prisma.nseExamItem.findUnique({ where: { attemptId_sortOrder: { attemptId: id, sortOrder: parsed.data.index } }, select: { questionId: true } });
  if (!item) return NextResponse.json({ error: "Question not found." }, { status: 404 });

  const key = { userId: session.user.id, questionId: item.questionId };
  if (parsed.data.bookmarked) await prisma.nseBookmark.upsert({ where: { userId_questionId: key }, create: key, update: {} });
  else await prisma.nseBookmark.deleteMany({ where: key });
  return NextResponse.json({ bookmarked: parsed.data.bookmarked });
}
