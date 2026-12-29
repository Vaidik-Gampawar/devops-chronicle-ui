/** Compress static raster uploads on the device before sending the existing upload. */
export async function compressImage(file: File): Promise<File> {
  if (
    !["image/jpeg", "image/png"].includes(file.type) ||
    typeof createImageBitmap !== "function"
  )
    return file;
  try {
    // Preserve APNG animation rather than flattening it through canvas.
    if (file.type === "image/png") {
      const data = new DataView(await file.arrayBuffer());
      for (let offset = 8; offset + 12 <= data.byteLength;) {
        const length = data.getUint32(offset);
        if (data.getUint32(offset + 4) === 0x6163544c) return file; // acTL
        if (length > data.byteLength - offset - 12) return file;
        offset += length + 12;
      }
    }
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close();
      return file;
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82),
    );
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size)
      return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, {
      type: "image/webp",
    });
  } catch {
    return file;
  }
}
