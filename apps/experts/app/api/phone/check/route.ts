import { NextResponse, type NextRequest } from "next/server";
import { indianPhoneSchema, otpSchema } from "@repo/experts-shared/schemas";
import { checkVerification } from "@/services/phone.service";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  const parsedPhone = indianPhoneSchema.safeParse(body?.phone);
  const parsedCode = otpSchema.safeParse(body?.code);
  if (!parsedPhone.success || !parsedCode.success) {
    return NextResponse.json(
      { ok: false, error: "Enter the 6-digit code." },
      { status: 400 },
    );
  }

  const result = await checkVerification(parsedPhone.data, parsedCode.data);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
