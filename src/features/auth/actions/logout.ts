"use server";

import { revalidatePath } from "next/cache";
import { clearSessionCookie } from "@/composition/server-services";

export async function logout(): Promise<void> {
  await clearSessionCookie();
  revalidatePath("/");
}
