import ImageKit, { toFile } from "@imagekit/nodejs";

const getPrivateKey = (): string | undefined =>
  process.env.IMAGEKIT_PRIVATE_KEY || process.env.IMAGEKIT_PRIVAT_KEY;

let imagekitClient: ImageKit | null = null;

function getImageKitClient(): ImageKit {
  const privateKey = getPrivateKey();
  if (!privateKey) {
    throw new Error("IMAGEKIT_PRIVATE_KEY is not configured");
  }
  if (!imagekitClient) {
    imagekitClient = new ImageKit({ privateKey });
  }
  return imagekitClient;
}

const hasImageKitConfig = (): boolean => {
  return Boolean(getPrivateKey());
};

// originalName = "My Photo (1).png"
// result: "chat-1749300000000-My_Photo__1_.png"
// this helper makes a safe, unique filename for uploaded files.
function createFileName(originalName = "upload"): string {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `chat-${Date.now()}-${safeName}`;
}

/**
 * Upload image or video to ImageKit
 * @see https://imagekit.io/docs/api-reference/upload-file/upload-file
 */
async function uploadChatMedia(file: Express.Multer.File): Promise<string> {
  const fileName = createFileName(file.originalname);

  const result = await getImageKitClient().files.upload({
    file: await toFile(file.buffer, fileName, { type: file.mimetype }),
    fileName,
    folder: "/chat",
  });

  if (!result.url) {
    throw new Error("ImageKit upload did not return a URL");
  }

  return result.url;
}

export { uploadChatMedia, hasImageKitConfig };
