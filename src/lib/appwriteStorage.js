import { Client, Storage, ID } from 'appwrite';

// ============================================
// APPWRITE CONFIGURATION
// ============================================
// Config is loaded from .env file
// See .env.example for setup instructions
//
// SETUP:
// 1. Copy .env.example to .env
// 2. Fill in your Appwrite credentials
// 3. Restart dev server
// ============================================

const APPWRITE_CONFIG = {
    endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1',
    projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID || 'YOUR_PROJECT_ID',
    bucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID || 'YOUR_BUCKET_ID',
};

// Initialize Appwrite Client
const client = new Client()
    .setEndpoint(APPWRITE_CONFIG.endpoint)
    .setProject(APPWRITE_CONFIG.projectId);

// Initialize Storage
const storage = new Storage(client);

/**
 * Appwrite Storage Service
 */
class AppwriteStorageService {
    /**
     * Upload file to Appwrite bucket
     * @param {File} file - File object to upload
     * @param {string} fileName - Custom file name (optional)
     * @returns {Promise<{success: boolean, fileId: string, url: string, error?: string}>}
     */
    static async uploadFile(file, fileName = null) {
        try {
            // Validate file is a File/Blob object
            if (!file || !(file instanceof File || file instanceof Blob)) {
                throw new Error('Invalid file object. Must be a File or Blob instance.');
            }

            const fileId = ID.unique();
            const name = fileName || `transaction_${Date.now()}_${file.name}`;

            console.log('Uploading file to Appwrite...', { 
                fileId, 
                name, 
                size: file.size,
                type: file.type,
                isFile: file instanceof File,
                isBlob: file instanceof Blob
            });

            // Convert to File if it's a Blob (browser-image-compression might return Blob)
            let uploadFile = file;
            if (!(file instanceof File) && file instanceof Blob) {
                // Convert Blob to File with proper name
                const originalName = file.name || 'compressed-image.jpg';
                uploadFile = new File([file], originalName, { 
                    type: file.type || 'image/jpeg',
                    lastModified: Date.now()
                });
                console.log('Converted Blob to File:', uploadFile);
            }

            // Upload file to Appwrite bucket
            const response = await storage.createFile(
                APPWRITE_CONFIG.bucketId,
                fileId,
                uploadFile,
                [
                    // Permissions (adjust as needed)
                    // For public access:
                    // Permission.read(Role.any())
                ]
            );

            // Get file URL
            const fileUrl = this.getFileUrl(response.$id);

            console.log('File uploaded successfully:', { fileId: response.$id, url: fileUrl });

            return {
                success: true,
                fileId: response.$id,
                url: fileUrl,
                fileName: response.name,
                size: response.sizeOriginal,
            };
        } catch (error) {
            console.error('Error uploading file to Appwrite:', error);
            return {
                success: false,
                error: error.message || 'Failed to upload file',
            };
        }
    }

    /**
     * Get file view URL
     * @param {string} fileId - File ID
     * @returns {string} File URL
     */
    static getFileUrl(fileId) {
        return `${APPWRITE_CONFIG.endpoint}/storage/buckets/${APPWRITE_CONFIG.bucketId}/files/${fileId}/view`;
    }

    /**
     * Get file preview URL (for images with resize)
     * @param {string} fileId - File ID
     * @param {number} width - Width (optional)
     * @param {number} height - Height (optional)
     * @returns {string} Preview URL
     */
    static getFilePreview(fileId, width = 400, height = 400) {
        return `${APPWRITE_CONFIG.endpoint}/storage/buckets/${APPWRITE_CONFIG.bucketId}/files/${fileId}/preview?width=${width}&height=${height}`;
    }

    /**
     * Delete file from Appwrite bucket
     * @param {string} fileId - File ID to delete
     * @returns {Promise<{success: boolean, error?: string}>}
     */
    static async deleteFile(fileId) {
        try {
            if (!fileId) {
                throw new Error('File ID is required');
            }

            console.log('Deleting file from Appwrite...', { fileId });

            await storage.deleteFile(APPWRITE_CONFIG.bucketId, fileId);

            console.log('File deleted successfully:', { fileId });

            return {
                success: true,
            };
        } catch (error) {
            console.error('Error deleting file from Appwrite:', error);
            return {
                success: false,
                error: error.message || 'Failed to delete file',
            };
        }
    }

    /**
     * Get file info
     * @param {string} fileId - File ID
     * @returns {Promise<Object>} File info
     */
    static async getFile(fileId) {
        try {
            const file = await storage.getFile(APPWRITE_CONFIG.bucketId, fileId);
            return file;
        } catch (error) {
            console.error('Error getting file info:', error);
            throw error;
        }
    }

    /**
     * Check if Appwrite is configured
     * @returns {boolean}
     */
    static isConfigured() {
        return (
            APPWRITE_CONFIG.projectId !== 'YOUR_PROJECT_ID' &&
            APPWRITE_CONFIG.bucketId !== 'YOUR_BUCKET_ID'
        );
    }
}

export default AppwriteStorageService;
export { APPWRITE_CONFIG };
