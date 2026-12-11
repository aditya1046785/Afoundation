import * as z from "zod";
import { teamMemberSchema } from "@/lib/validations";
import { generateSlug } from "@/lib/utils";
import { uploadImageToCloudinary } from "@/lib/cloudinary-upload";

export const galleryUploadSchema = z
  .object({
    mode: z.enum(["select", "create"]),
    albumId: z.string().optional(),
    newAlbumTitle: z.string().optional(),
    caption: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.mode === "select" && !data.albumId) return false;
      if (data.mode === "create" && (!data.newAlbumTitle || data.newAlbumTitle.length < 3)) return false;
      return true;
    },
    { message: "Please select an existing album or provide a valid new album title.", path: ["newAlbumTitle"] },
  );

export type GalleryUploadFormData = z.infer<typeof galleryUploadSchema>;

export function buildNewAlbumPayload(title: string) {
  return {
    title,
    slug: generateSlug(title),
    coverImage: "",
    isFeatured: false,
    isVisible: true,
  };
}

/** Upload photos sequentially to Cloudinary and register them on the album; update cover if newly created. */
export async function uploadGalleryPhotosSequence(input: {
  files: File[];
  albumId: string;
  caption?: string;
  isNewAlbum: boolean;
}) {
  const uploadedUrls: string[] = [];
  for (let i = 0; i < input.files.length; i++) {
    const imageUrl = await uploadImageToCloudinary(input.files[i]);
    uploadedUrls.push(imageUrl);

    const photoRes = await fetch("/api/gallery/photos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        albumId: input.albumId,
        imageUrl,
        caption: input.caption,
        displayOrder: i,
      }),
    });

    const photoData = await photoRes.json();
    if (!photoData.success) {
      throw new Error(photoData.error || `Failed to upload image ${i + 1}`);
    }
  }

  if (input.isNewAlbum && uploadedUrls[0]) {
    await fetch(`/api/gallery/albums/${input.albumId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coverImage: uploadedUrls[0] }),
    });
  }

  return uploadedUrls;
}

export type TeamFormData = z.input<typeof teamMemberSchema>;

export const EMPTY_TEAM_FORM: TeamFormData = {
  name: "",
  role: "",
  category: "Core Team",
  photo: "",
  bio: "",
  displayOrder: 0,
  instagramUrl: "",
  facebookUrl: "",
  linkedinUrl: "",
  twitterUrl: "",
};
