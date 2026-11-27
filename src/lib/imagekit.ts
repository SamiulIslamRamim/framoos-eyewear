import crypto from "node:crypto";

export function getUploadAuth() {
  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 60 * 20; // must be < 1h
  const signature = crypto
    .createHmac("sha1", process.env.IMAGEKIT_PRIVATE_KEY!)
    .update(token + expire)
    .digest("hex");
  return { token, expire, signature, publicKey: process.env.IMAGEKIT_PUBLIC_KEY! };
}

/** Best-effort delete; never throws. */
export async function deleteImages(fileIds: (string | null | undefined)[]) {
  const auth = "Basic " + Buffer.from(process.env.IMAGEKIT_PRIVATE_KEY + ":").toString("base64");
  await Promise.allSettled(
    fileIds.filter(Boolean).map((id) =>
      fetch(`https://api.imagekit.io/v1/files/${id}`, { method: "DELETE", headers: { Authorization: auth } })
    )
  );
}