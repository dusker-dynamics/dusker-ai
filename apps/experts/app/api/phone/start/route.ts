import { NextResponse, type NextRequest } from "next/server";
import { indianPhoneSchema } from "@repo/experts-shared/schemas";
import { startVerification } from "@/services/phone.service";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = indianPhoneSchema.safeParse(body?.phone);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Enter a valid phone number." },
      { status: 400 },
    );
  }

  const result = await startVerification(parsed.data);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
