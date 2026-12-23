/** Center-crop and compress a photo file to a small JPEG data URL for fast mobile uploads. */
export async function compressCardPhoto(file: File, targetW = 540, targetH = 600): Promise<string> {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
        throw new Error("Use JPG, PNG, or WebP photo");
    }
    const objectUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error("Could not read image"));
            el.src = objectUrl;
        });
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");

        const targetRatio = targetW / targetH;
        const srcRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (srcRatio > targetRatio) {
            sw = Math.round(img.height * targetRatio);
            sx = Math.round((img.width - sw) / 2);
        } else {
            sh = Math.round(img.width / targetRatio);
            sy = Math.round((img.height - sh) / 2);
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.84);
        if (dataUrl.length > 650_000) return canvas.toDataURL("image/jpeg", 0.65);
        return dataUrl;
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}
