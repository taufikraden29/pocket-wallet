import imageCompression from 'browser-image-compression';

/**
 * Compress image file before upload
 * @param {File} file - Image file to compress
 * @param {Object} options - Compression options
 * @returns {Promise<File>} Compressed image file
 */
export async function compressImage(file, options = {}) {
    const defaultOptions = {
        maxSizeMB: 1, // Maximum file size in MB
        maxWidthOrHeight: 1920, // Max width or height
        useWebWorker: true, // Use web worker for better performance
        fileType: 'image/jpeg', // Output format
        initialQuality: 0.8, // Initial quality (0-1),
    };

    const compressionOptions = {
        ...defaultOptions,
        ...options,
    };

    try {
        console.log('Original file size:', (file.size / 1024 / 1024).toFixed(2), 'MB');
        console.log('Original file type:', file.type);
        console.log('Original file name:', file.name);

        const compressedBlob = await imageCompression(file, compressionOptions);

        console.log('Compressed file size:', (compressedBlob.size / 1024 / 1024).toFixed(2), 'MB');
        console.log('Compressed type:', compressedBlob.type);
        console.log(
            'Compression ratio:',
            ((1 - compressedBlob.size / file.size) * 100).toFixed(2),
            '%'
        );

        // Convert to File if it's a Blob (browser-image-compression returns Blob)
        let compressedFile = compressedBlob;
        if (!(compressedBlob instanceof File) && compressedBlob instanceof Blob) {
            // Sanitize filename (remove special characters, spaces)
            const sanitizedName = file.name
                .replace(/[^a-zA-Z0-9._-]/g, '_')  // Replace special chars with underscore
                .replace(/\s+/g, '_');              // Replace spaces with underscore
            
            compressedFile = new File([compressedBlob], sanitizedName, {
                type: compressedBlob.type || 'image/jpeg',
                lastModified: Date.now(),
            });
            
            console.log('Converted Blob to File with sanitized name:', compressedFile.name);
        }

        return compressedFile;
    } catch (error) {
        console.error('Error compressing image:', error);
        // Return original file if compression fails
        return file;
    }
}

/**
 * Validate if file is an image
 * @param {File} file - File to validate
 * @returns {boolean}
 */
export function isValidImage(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    return file && validTypes.includes(file.type);
}

/**
 * Get image dimensions
 * @param {File} file - Image file
 * @returns {Promise<{width: number, height: number}>}
 */
export function getImageDimensions(file) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = () => {
            URL.revokeObjectURL(url);
            resolve({
                width: img.width,
                height: img.height,
            });
        };

        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Failed to load image'));
        };

        img.src = url;
    });
}

/**
 * Format file size to human readable
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted size
 */
export function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
