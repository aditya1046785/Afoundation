import { revalidatePath } from "next/cache";

/** Invalidate public HTML only after a successful CMS mutation. */
export function revalidatePublicContent() {
    revalidatePath("/(public)", "layout");
}
