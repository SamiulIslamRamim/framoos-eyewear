export async function uploadToImageKit(file: File, folder = "/framoos/products") {
  if (!file.type.startsWith("image/")) throw new Error("Only image files are allowed.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Image must be under 5 MB.");

  const auth = await fetch("/api/admin/imagekit/auth").then((r) => r.json());
  const fd = new FormData();
  fd.append("file", file);
  fd.append("fileName", file.name);
  fd.append("folder", folder);
  fd.append("useUniqueFileName", "true");
  fd.append("publicKey", auth.publicKey);
  fd.append("signature", auth.signature);
  fd.append("expire", String(auth.expire));
  fd.append("token", auth.token);

  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", body: fd });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.message ?? "Upload failed");
  const j = await res.json();
  return { url: j.url as string, fileId: j.fileId as string };
}