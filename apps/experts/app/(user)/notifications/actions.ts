"use server";

import { revalidatePath } from "next/cache";
import { markAllRead, markRead } from "@/services/notifications.service";

export async function markAllReadAction() {
  await markAllRead();
  revalidatePath("/", "layout");
}

export async function markReadAction(id: string) {
  await markRead(id);
  revalidatePath("/", "layout");
}
