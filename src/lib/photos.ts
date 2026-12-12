import { clear, createStore, get, setMany } from "idb-keyval";
import { newId } from "./demo";

const store = createStore("kova-writer", "photos");
export const clearPhotos = () => clear(store);
export const readPhoto = (id: string) => get<Blob>(id, store);
export const photoTypes =
  "image/jpeg,image/png,image/heic,image/heif,.heic,.heif,.jpg,.jpeg,.png";
export const maxPhotos = 9;
const maxBytes = 10 * 1024 * 1024;

async function prepare(file: File) {
  let blob: Blob = file;
  if (/image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) {
    const { heicTo } = await import("heic-to");
    blob = await heicTo({ blob: file, type: "image/jpeg", quality: 0.91 });
  } else if (
    !/^image\/(jpeg|png)$/i.test(file.type) &&
    !/\.(jpe?g|png)$/i.test(file.name)
  ) {
    throw Error("请选择 JPG、PNG 或 HEIC 图片。");
  }
  const image = new Image();
  const url = URL.createObjectURL(blob);
  try {
    image.src = url;
    await image.decode();
    if (blob.size <= maxBytes) return blob;
    const canvas = document.createElement("canvas");
    const scale = Math.min(
      1,
      3200 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.9, 0.78, 0.6]) {
      const jpg = await new Promise<Blob | null>((done) =>
        canvas.toBlob(done, "image/jpeg", quality),
      );
      if (jpg && jpg.size <= maxBytes) return jpg;
    }
    throw Error();
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Store the actual bytes outside the JSON demo state. Undo and drafts use stable IDs.
export async function importPhotos(files: File[], remaining: number) {
  if (files.length > remaining)
    throw Error("每篇最多 9 张图片，还可添加 " + remaining + " 张。");
  const photos: [string, Blob][] = [];
  for (const file of files) {
    try {
      photos.push(["photo:" + newId(), await prepare(file)]);
    } catch {
      throw Error(
        "无法读取「" + file.name + "」，请改用有效的 JPG、PNG 或 HEIC 图片。",
      );
    }
  }
  try {
    await setMany(photos, store);
  } catch {
    throw Error("无法保存图片，请检查浏览器存储空间。");
  }
  return photos.map(([id]) => id);
}
