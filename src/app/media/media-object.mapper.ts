import { MediaType } from "./media-type.enum";
import { MediaObject } from "./media-object.interface";

export class MediaMapper {
  private static imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  private static videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi'];

  static map(rootDir: string, mediaFiles: string[]): MediaObject[] {
    return mediaFiles.map(file => {
      const mediaType = this.getMediaType(file);

      return {
        mediaType,
        mediaPath: this.joinPath(rootDir, file),
        thumbnailPath: this.buildThumbnailPath(rootDir, file)
      };
    });
  }

  private static getMediaType(file: string): MediaType {
    const ext = file.substring(file.lastIndexOf('.')).toLowerCase();

    if (this.imageExtensions.includes(ext)) {
      return MediaType.Image;
    }

    if (this.videoExtensions.includes(ext)) {
      return MediaType.Video;
    }

    throw new Error(`Unsupported media type: ${file}`);
  }

  private static buildThumbnailPath(rootDir: string, file: string): string {
    const lastSlash = file.lastIndexOf('/');
    const dir = lastSlash >= 0 ? file.substring(0, lastSlash + 1) : '';
    const filename = lastSlash >= 0 ? file.substring(lastSlash + 1) : file;

    const nameWithoutExt = filename.includes('.')
      ? filename.substring(0, filename.lastIndexOf('.'))
      : filename;

    const thumbnailFile = `${dir}thumb_${nameWithoutExt}.jpg`;

    return this.joinPath(rootDir, thumbnailFile);
  }

  private static joinPath(rootDir: string, file: string): string {
    return rootDir.endsWith('/')
      ? `${rootDir}${file}`
      : `${rootDir}/${file}`;
  }
}