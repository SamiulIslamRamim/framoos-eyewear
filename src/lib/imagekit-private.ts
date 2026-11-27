import ImageKit, { toFile } from "@imagekit/nodejs";

const ik = () => new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY! });

export async function uploadPrivate(file: File, folder = "/framoos/prescriptions") {
  const r = await ik().files.upload({
    file: await toFile(file), fileName: file.name || "prescription", folder,
    isPrivateFile: true, useUniqueFileName: true,
  });
  return { fileId: r.fileId!, url: r.url! };
}

export const signedUrl = (url: string, expiresIn = 300) =>
  ik().helper.buildSrc({ urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT!, src: url, signed: true, expiresIn });