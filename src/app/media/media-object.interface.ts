import { MediaType } from "./media-type.enum";

export interface MediaObject {
  mediaType: MediaType;
  mediaPath: string;
  thumbnailPath: string;
}
