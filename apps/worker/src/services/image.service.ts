export type GeneratedVariants = {
  displayUrl: string;
  thumbUrl: string;
};

export interface ImageService {
  generateVariants: (objectKey: string) => Promise<GeneratedVariants>;
}

export const imageService: ImageService = {
  async generateVariants(objectKey: string): Promise<GeneratedVariants> {
    return {
      displayUrl: `${objectKey}.display.jpg`,
      thumbUrl: `${objectKey}.thumb.jpg`
    };
  }
};
