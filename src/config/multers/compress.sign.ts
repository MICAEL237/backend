// import { spawn } from "node:child_process";
// import { randomUUID } from "node:crypto";
// import fs from "node:fs/promises";
// import path from "node:path";
// import ffmpegPath from "ffmpeg-static";
// import sharp from "sharp";
// import { SIGN_UPLOAD } from "./multer.sign";

// export type SignalementMedia = {
//   path: string;
//   mimetype: string;
// };

// async function removeFiles(paths: string[]) {
//   await Promise.all(
//     paths.map(async (filePath) => {
//       try {
//         await fs.unlink(filePath);
//       } catch (error) {
//         if (
//           !(error instanceof Error) ||
//           !("code" in error) ||
//           error.code !== "ENOENT"
//         ) {
//           throw error;
//         }
//       }
//     }),
//   );
// }

// function compressVideo(inputPath: string, outputPath: string) {
//   const ffmpegBinary = ffmpegPath;
//   if (!ffmpegBinary) {
//     throw new Error("Le binaire FFmpeg est indisponible");
//   }

//   return new Promise<void>((resolve, reject) => {
//     const child = spawn(
//       ffmpegBinary,
//       [
//         "-y",
//         "-i",
//         inputPath,
//         "-map",
//         "0:v:0",
//         "-map",
//         "0:a?",
//         "-vf",
//         "scale=w='min(1280,iw)':h=-2",
//         "-c:v",
//         "libx264",
//         "-preset",
//         "veryfast",
//         "-crf",
//         "28",
//         "-c:a",
//         "aac",
//         "-b:a",
//         "96k",
//         "-movflags",
//         "+faststart",
//         "-f",
//         "mp4",
//         outputPath,
//       ],
//       { stdio: "ignore" },
//     );
//     let timedOut = false;
//     const timeout = setTimeout(() => {
//       timedOut = true;
//       child.kill();
//     }, 120_000);

//     child.once("error", (error: Error) => {
//       clearTimeout(timeout);
//       reject(error);
//     });
//     child.once("close", (code: number | null) => {
//       clearTimeout(timeout);
//       if (timedOut) {
//         reject(new Error("Le délai de compression vidéo est dépassé"));
//       } else if (code !== 0) {
//         reject(new Error(`Échec de compression vidéo (code ${code})`));
//       } else {
//         resolve();
//       }
//     });
//   });
// }

// export async function CompressSignalementFiles(
//   files: Express.Multer.File[],
// ): Promise<SignalementMedia[]> {
//   const generatedPaths: string[] = [];
//   const compressed: SignalementMedia[] = [];

//   try {
//     for (const file of files) {
//       const isImage = file.mimetype.startsWith("image/");
//       const outputPath = path.join(
//         SIGN_UPLOAD,
//         `signa-${randomUUID()}.${isImage ? "webp" : "mp4"}`,
//       );
//       generatedPaths.push(outputPath);

//       if (isImage) {
//         await sharp(file.path, { limitInputPixels: 40_000_000 })
//           .rotate()
//           .webp({ quality: 80, effort: 4 })
//           .toFile(outputPath);
//       } else if (file.mimetype.startsWith("video/")) {
//         await compressVideo(file.path, outputPath);
//       } else {
//         throw new Error("Type de fichier non pris en charge");
//       }

//       await fs.unlink(file.path);
//       compressed.push({
//         path: outputPath,
//         mimetype: isImage ? "image/webp" : "video/mp4",
//       });
//     }

//     return compressed;
//   } catch (error) {
//     await removeFiles([...files.map(({ path: filePath }) => filePath), ...generatedPaths]);
//     throw error;
//   }
// }

// export async function RemoveSignalementFiles(paths: string[]) {
//   await removeFiles(paths);
// }
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import sharp from "sharp";
import { SIGN_UPLOAD } from "./multer.sign";

export type SignalementMedia = {
  path: string;
  mimetype: string;
};

async function removeFiles(paths: string[]) {
  await Promise.all(
    paths.map(async (filePath) => {
      try {
        await fs.unlink(filePath);
      } catch (error) {
        if (
          !(error instanceof Error) ||
          !("code" in error) ||
          error.code !== "ENOENT"
        ) {
          throw error;
        }
      }
    }),
  );
}

function compressVideo(inputPath: string, outputPath: string) {
  const ffmpegBinary = ffmpegPath;
  if (!ffmpegBinary) {
    throw new Error("Le binaire FFmpeg est indisponible");
  }

  return new Promise<void>((resolve, reject) => {
    const child = spawn(
      ffmpegBinary,
      [
        "-y",
        "-i",
        inputPath,
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
        "-vf",
        "scale=w='min(1280,iw)':h=-2",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "28",
        "-c:a",
        "aac",
        "-b:a",
        "96k",
        "-movflags",
        "+faststart",
        "-f",
        "mp4",
        outputPath,
      ],
      { stdio: "ignore" },
    );
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, 120_000);

    child.once("error", (error: Error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("close", (code: number | null) => {
      clearTimeout(timeout);
      if (timedOut) {
        reject(new Error("Le délai de compression vidéo est dépassé"));
      } else if (code !== 0) {
        reject(new Error(`Échec de compression vidéo (code ${code})`));
      } else {
        resolve();
      }
    });
  });
}

export async function CompressSignalementFiles(
  files: Express.Multer.File[],
): Promise<SignalementMedia[]> {
  const generatedPaths: string[] = [];
  const compressed: SignalementMedia[] = [];

  try {
    for (const file of files) {
      const isImage = file.mimetype.startsWith("image/");
      const outputPath = path.join(
        SIGN_UPLOAD,
        `signa-${randomUUID()}.${isImage ? "webp" : "mp4"}`,
      );
      generatedPaths.push(outputPath);

      if (isImage) {
        await sharp(file.path, { limitInputPixels: 40_000_000 })
          .rotate()
          .webp({ quality: 80, effort: 4 })
          .toFile(outputPath);
      } else if (file.mimetype.startsWith("video/")) {
        await compressVideo(file.path, outputPath);
      } else {
        throw new Error("Type de fichier non pris en charge");
      }

      await fs.unlink(file.path);
      compressed.push({
        path: outputPath,
        mimetype: isImage ? "image/webp" : "video/mp4",
      });
    }

    return compressed;
  } catch (error) {
    await removeFiles([...files.map(({ path: filePath }) => filePath), ...generatedPaths]);
    throw error;
  }
}

export async function RemoveSignalementFiles(paths: string[]) {
  await removeFiles(paths);
}
