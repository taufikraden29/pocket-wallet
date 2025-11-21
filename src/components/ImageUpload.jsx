import { useState, useRef } from 'react';
import { compressImage, isValidImage, formatFileSize } from '../utils/imageCompression';
import { Button, Badge } from './ui';

/**
 * ImageUpload Component
 * Handles image selection, preview, and compression
 */
function ImageUpload({ onImageSelect, initialImage = null, disabled = false }) {
    const [preview, setPreview] = useState(initialImage);
    const [selectedFile, setSelectedFile] = useState(null);
    const [isCompressing, setIsCompressing] = useState(false);
    const [compressionInfo, setCompressionInfo] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        // Validate file type
        if (!isValidImage(file)) {
            alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
            return;
        }

        // Validate file size (max 10MB original)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            alert('Image is too large. Maximum size is 10MB');
            return;
        }

        setIsCompressing(true);

        try {
            // Show original preview immediately
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);

            // Compress image
            const compressedFile = await compressImage(file, {
                maxSizeMB: 1,
                maxWidthOrHeight: 1920,
                initialQuality: 0.8,
            });

            // Store compression info
            const info = {
                originalSize: file.size,
                compressedSize: compressedFile.size,
                ratio: ((1 - compressedFile.size / file.size) * 100).toFixed(1),
            };
            setCompressionInfo(info);

            // Set selected file
            setSelectedFile(compressedFile);

            // Notify parent component
            if (onImageSelect) {
                onImageSelect(compressedFile);
            }

            console.log('Image compressed:', info);
        } catch (error) {
            console.error('Error handling image:', error);
            alert('Failed to process image');
        } finally {
            setIsCompressing(false);
        }
    };

    const handleRemove = () => {
        setPreview(null);
        setSelectedFile(null);
        setCompressionInfo(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (onImageSelect) {
            onImageSelect(null);
        }
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="space-y-3">
            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleFileSelect}
                disabled={disabled || isCompressing}
                className="hidden"
            />

            {/* Preview or Upload Button */}
            {preview ? (
                <div className="relative">
                    {/* Image Preview */}
                    <div className="relative rounded-xl overflow-hidden border-2 border-gray-200 bg-gray-50">
                        <img
                            src={preview}
                            alt="Receipt preview"
                            className="w-full h-auto max-h-64 object-contain"
                        />

                        {/* Compression Badge */}
                        {compressionInfo && (
                            <div className="absolute top-2 left-2">
                                <Badge variant="success" size="sm">
                                    📦 Compressed {compressionInfo.ratio}%
                                </Badge>
                            </div>
                        )}

                        {/* Loading Overlay */}
                        {isCompressing && (
                            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                <div className="text-center text-white">
                                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent mx-auto mb-2"></div>
                                    <p className="text-sm font-medium">Compressing...</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* File Info */}
                    {selectedFile && compressionInfo && (
                        <div className="flex items-center justify-between text-xs text-gray-600 mt-2 px-1">
                            <span>
                                {formatFileSize(compressionInfo.originalSize)} →{' '}
                                {formatFileSize(compressionInfo.compressedSize)}
                            </span>
                            <span className="text-green-600 font-medium">
                                Saved {formatFileSize(compressionInfo.originalSize - compressionInfo.compressedSize)}
                            </span>
                        </div>
                    )}

                    {/* Remove Button */}
                    <Button
                        variant="danger"
                        size="sm"
                        onClick={handleRemove}
                        disabled={disabled || isCompressing}
                        className="w-full mt-2"
                    >
                        🗑️ Remove Image
                    </Button>
                </div>
            ) : (
                <button
                    onClick={handleButtonClick}
                    disabled={disabled || isCompressing}
                    className="w-full p-8 border-2 border-dashed border-gray-300 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                    <div className="text-center">
                        <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                            📸
                        </div>
                        <p className="text-sm font-medium text-gray-700 mb-1">
                            Click to upload receipt image
                        </p>
                        <p className="text-xs text-gray-500">
                            JPEG, PNG, GIF or WebP (max 10MB)
                        </p>
                        <p className="text-xs text-green-600 mt-2 font-medium">
                            🎯 Auto-compress before upload
                        </p>
                    </div>
                </button>
            )}

            {/* Help Text */}
            <div className="text-xs text-gray-500 px-1">
                <p>💡 Tips:</p>
                <ul className="list-disc list-inside space-y-1 mt-1 ml-2">
                    <li>Take clear photo of receipt/invoice</li>
                    <li>Images are automatically compressed to save space</li>
                    <li>Maximum 1MB after compression</li>
                </ul>
            </div>
        </div>
    );
}

export default ImageUpload;
