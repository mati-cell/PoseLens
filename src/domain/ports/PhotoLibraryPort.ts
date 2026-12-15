export interface PhotoLibraryPort {
  deleteLocalShot(uri: string): Promise<void>;
  saveToGallery(uri: string): Promise<void>;
}
