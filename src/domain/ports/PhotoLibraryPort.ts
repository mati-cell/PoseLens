export interface PhotoLibraryPort {
  deleteLocalShot(uri: string): Promise<void>;
}
