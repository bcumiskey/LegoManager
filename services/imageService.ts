import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

class ImageService {
  private imageDirectory = `${FileSystem.documentDirectory}lego_images/`;

  constructor() {
    if (Platform.OS !== 'web') {
      this.ensureDirectoryExists();
    }
  }

  private async ensureDirectoryExists() {
    if (Platform.OS === 'web') {
      return;
    }
    
    const dirInfo = await FileSystem.getInfoAsync(this.imageDirectory);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(this.imageDirectory, { intermediates: true });
    }
  }

  // Request permissions
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') {
      return true; // Web doesn't need these permissions
    }
    
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    return cameraStatus === 'granted' && mediaStatus === 'granted';
  }

  // Take photo with camera
  async takePhoto(): Promise<string | null> {
    if (Platform.OS === 'web') {
      throw new Error('Camera not available on web platform');
    }
    
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error('Camera permissions not granted');
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      return await this.saveImage(result.assets[0].uri);
    }

    return null;
  }

  // Pick image from gallery
  async pickImage(): Promise<string | null> {
    if (Platform.OS === 'web') {
      // On web, we can still use the image picker for file selection
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri; // Return the blob URI directly on web
      }
      return null;
    }
    
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error('Media library permissions not granted');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      return await this.saveImage(result.assets[0].uri);
    }

    return null;
  }

  // Pick multiple images
  async pickMultipleImages(): Promise<string[]> {
    if (Platform.OS === 'web') {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        return result.assets.map(asset => asset.uri);
      }
      return [];
    }
    
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error('Media library permissions not granted');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const savedImages: string[] = [];
      for (const asset of result.assets) {
        const savedUri = await this.saveImage(asset.uri);
        if (savedUri) {
          savedImages.push(savedUri);
        }
      }
      return savedImages;
    }

    return [];
  }

  // Save image to app directory
  private async saveImage(uri: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return uri; // On web, just return the URI as-is
    }
    
    try {
      const filename = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
      const newPath = `${this.imageDirectory}${filename}`;
      
      await FileSystem.copyAsync({
        from: uri,
        to: newPath,
      });

      return newPath;
    } catch (error) {
      console.error('Error saving image:', error);
      return null;
    }
  }

  // Delete image
  async deleteImage(uri: string): Promise<boolean> {
    if (Platform.OS === 'web') {
      return true; // On web, we can't delete files, so just return success
    }
    
    try {
      await FileSystem.deleteAsync(uri);
      return true;
    } catch (error) {
      console.error('Error deleting image:', error);
      return false;
    }
  }

  // Get image info
  async getImageInfo(uri: string) {
    if (Platform.OS === 'web') {
      return { exists: true, uri }; // Return basic info on web
    }
    
    try {
      return await FileSystem.getInfoAsync(uri);
    } catch (error) {
      console.error('Error getting image info:', error);
      return null;
    }
  }

  // Compress image for better performance
  async compressImage(uri: string, quality: number = 0.7): Promise<string | null> {
    if (Platform.OS === 'web') {
      return uri; // On web, return the original URI
    }
    
    try {
      const manipResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: quality,
      });

      if (!manipResult.canceled && manipResult.assets[0]) {
        return await this.saveImage(manipResult.assets[0].uri);
      }

      return null;
    } catch (error) {
      console.error('Error compressing image:', error);
      return null;
    }
  }

  // Create thumbnail
  async createThumbnail(uri: string): Promise<string | null> {
    // For now, we'll use the same image
    // In a production app, you might want to create actual thumbnails
    return uri;
  }
}

export const imageService = new ImageService();