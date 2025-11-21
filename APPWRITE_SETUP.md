# 📸 Appwrite Image Upload Setup Guide

## ✨ Feature: Transaction Receipt Image Upload

This app supports uploading receipt/invoice images for transactions with **auto-compression** before upload to Appwrite Storage.

---

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Appwrite Account
```
1. Go to https://cloud.appwrite.io/
2. Sign up for free account
3. Verify your email
```

### Step 2: Create New Project
```
1. Click "Create Project"
2. Name: "Financial Tracker" (or any name)
3. Click "Create"
4. Copy your PROJECT ID (you'll need this)
```

### Step 3: Create Storage Bucket
```
1. Go to "Storage" in left sidebar
2. Click "Create Bucket"
3. Bucket Name: "transaction-images"
4. Click "Create"
5. Copy your BUCKET ID (you'll need this)
```

### Step 4: Configure Bucket Permissions
```
1. Open your bucket
2. Go to "Settings" tab
3. Scroll to "Permissions"
4. Add permissions:
   - Role: Any
   - Permissions: Create, Read, Update, Delete
   OR for better security:
   - Role: Users (if you implement auth)
   - Permissions: Create, Read, Update, Delete
5. Click "Update"
```

### Step 5: Setup Environment Variables

**Create `.env` file from template:**

```bash
# Copy example file
cp .env.example .env

# OR manually create .env file
touch .env
```

**Edit `.env` file and add your credentials:**

```env
# .env file
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=64abc123def456789    # ← Your Project ID
VITE_APPWRITE_BUCKET_ID=transaction-images-xyz  # ← Your Bucket ID
```

**Example with real values:**
```env
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=64f2a8e9c3d1b5a4e8f7
VITE_APPWRITE_BUCKET_ID=transaction-images-2024
```

**Important Notes:**
- ✅ File `.env` is already in `.gitignore` (won't be committed to git)
- ✅ Never share your `.env` file publicly
- ✅ All variables must start with `VITE_` for Vite.js
- ✅ Restart dev server after changing `.env`

### Step 6: Restart Dev Server

**Important:** You must restart the server to load `.env` variables!

```bash
# Stop current server (Ctrl+C or Cmd+C)
# Then restart:
npm run dev
```

### Step 7: Test Upload
```
1. Open app: http://localhost:5173
2. Go to Dashboard
3. Click "Add Transaction"
4. Scroll to "Receipt Image (Optional)"
5. Upload an image
6. Check if "✅ Image uploaded successfully!" appears
7. Go to Appwrite Console > Storage > Your Bucket
8. Verify image is uploaded
```

**If you see "⚠️ Appwrite not configured" warning:**
- Check if `.env` file exists
- Verify values are correct (no quotes, no extra spaces)
- Restart dev server
- Check browser console for errors

---

## 🎯 Features

### ✅ **Auto Image Compression**
- Original images are compressed before upload
- Target: Max 1MB after compression
- Max dimensions: 1920px width/height
- Quality: 80% (adjustable)
- Compression ratio displayed in UI

### ✅ **Smart Upload Flow**
```
1. User selects image
2. ⚡ Instant preview shown
3. 📦 Auto-compress in background
4. 💾 Compression stats displayed
5. 📤 Upload to Appwrite on form submit
6. ✅ Success notification
```

### ✅ **File Validation**
- Supported formats: JPEG, PNG, GIF, WebP
- Maximum original size: 10MB
- Invalid files rejected with error message

### ✅ **Image Management**
- Preview before upload
- Remove/replace image
- Auto-delete old image when updating
- Clean up on transaction delete

---

## 📁 File Structure

```
src/
├── lib/
│   ├── appwrite.js              # Appwrite storage service
│   └── storage.js               # Local storage (includes image data)
├── utils/
│   └── imageCompression.js      # Image compression utilities
├── components/
│   ├── ImageUpload.jsx          # Image upload component
│   └── TransactionForm.jsx      # Form with image upload
└── .env                         # Appwrite credentials (create this)
```

---

## 💾 Data Structure

### Transaction with Image:
```javascript
{
  id: "txn-123",
  description: "Lunch at restaurant",
  amount: 50000,
  type: "expense",
  categoryId: "food-cat",
  cashAccountId: "wallet-1",
  date: "2024-01-15",
  image: {                         // ← NEW: Image data
    fileId: "64abc...def",         // Appwrite file ID
    url: "https://cloud.appwrite.io/...",  // Full URL
    fileName: "transaction_1234567890_receipt.jpg",
    size: 245678                   // Size in bytes
  }
}
```

---

## 🎨 UI/UX Features

### **Upload Area (No Image):**
```
┌─────────────────────────────────┐
│            📸                   │
│   Click to upload receipt       │
│   JPEG, PNG, GIF or WebP        │
│   (max 10MB)                    │
│   🎯 Auto-compress before upload│
└─────────────────────────────────┘
```

### **Preview (With Image):**
```
┌─────────────────────────────────┐
│  📦 Compressed 67% ←Badge       │
│                                 │
│  [Receipt Image Preview]        │
│                                 │
│  2.5 MB → 825 KB                │
│  Saved 1.67 MB                  │
│                                 │
│  [🗑️ Remove Image]              │
└─────────────────────────────────┘
```

### **Helper Text:**
```
💡 Tips:
• Take clear photo of receipt/invoice
• Images are automatically compressed
• Maximum 1MB after compression
```

---

## 🔐 Security Best Practices

### 1. **Environment Variables**
```bash
# Create .env file (not committed to git)
cp .env.example .env

# Add to .gitignore
.env
.env.local
```

### 2. **Bucket Permissions**
For production, consider:
- User authentication (Appwrite Auth)
- File size limits
- Rate limiting
- CORS configuration

### 3. **Image Validation**
Already implemented:
- ✅ File type validation
- ✅ File size validation
- ✅ Error handling
- ✅ Compression before upload

---

## 🧪 Testing Checklist

```
✅ Test 1: Upload valid image (JPEG)
✅ Test 2: Upload large image (> 1MB) - should compress
✅ Test 3: Upload invalid file type (PDF) - should reject
✅ Test 4: Upload huge file (> 10MB) - should reject
✅ Test 5: Remove uploaded image
✅ Test 6: Update transaction with new image (old deleted)
✅ Test 7: Check compression ratio display
✅ Test 8: Verify image in Appwrite console
✅ Test 9: Test without Appwrite config - should show warning
✅ Test 10: Check image preview in transaction list
```

---

## 📊 Appwrite Dashboard

### Monitor Your Uploads:
```
1. Go to Appwrite Console
2. Select your project
3. Go to "Storage" → Your bucket
4. See all uploaded images:
   - File name
   - Size
   - Upload date
   - Preview
   - Download option
```

### Storage Limits (Free Plan):
- Storage: 2GB
- File upload limit: 50MB per file
- Bandwidth: 10GB/month
- More than enough for personal finance tracker!

---

## 🐛 Troubleshooting

### Problem: "Appwrite not configured" warning
**Solution:** 
1. Check if `.env` file exists in project root
2. Verify `.env` has correct values (no quotes needed)
3. Make sure variables start with `VITE_`
4. Restart dev server after editing `.env`
5. Check browser console: `console.log(import.meta.env)`

### Problem: Upload fails with 401 error
**Solution:**
1. Check Appwrite Console → Project Settings
2. Verify Project ID is correct
3. Check bucket permissions (must allow Create/Read)

### Problem: Upload fails with CORS error
**Solution:**
1. Go to Appwrite Console → Project Settings → Platforms
2. Add Web Platform
3. Hostname: `localhost` (for dev) or your domain (for production)

### Problem: Image too large / slow upload
**Solution:**
1. Compression is automatic
2. If still too large, adjust compression in `imageCompression.js`:
```javascript
const compressionOptions = {
    maxSizeMB: 0.5,  // Reduce to 500KB
    initialQuality: 0.7,  // Lower quality
};
```

### Problem: Can't see uploaded images
**Solution:**
1. Check browser console for errors
2. Verify image URL in Appwrite console
3. Check bucket permissions (must allow Read)
4. Check if file exists in bucket

---

## 🎉 Success Indicators

When everything is working correctly:

✅ **Upload Flow:**
```
1. Select image → Preview appears
2. See "Compressing..." overlay
3. See "📦 Compressed XX%" badge
4. See compression stats (size before/after)
5. Click "Add Transaction"
6. See "📤 Uploading image..." toast
7. See "✅ Image uploaded successfully!" toast
8. Transaction saved with image
```

✅ **Appwrite Console:**
```
Storage → Your Bucket → Files list shows:
- transaction_1234567890_receipt.jpg
- Size: ~800KB (compressed)
- Created: Just now
- Can preview and download
```

✅ **No Warning Messages:**
```
- No "Appwrite not configured" warning
- No CORS errors in console
- No 401/403 authentication errors
```

---

## 📝 Next Steps (Optional Enhancements)

### 1. Display Images in Transaction List
```javascript
// In transaction list component
{transaction.image && (
  <img 
    src={AppwriteStorageService.getFilePreview(transaction.image.fileId, 200, 200)}
    alt="Receipt"
    className="w-20 h-20 object-cover rounded"
  />
)}
```

### 2. Lightbox for Full Image View
```javascript
// Add image click handler
<img 
  src={transaction.image.url}
  onClick={() => openLightbox(transaction.image.url)}
  className="cursor-pointer hover:opacity-80"
/>
```

### 3. OCR Integration (Future)
- Use Appwrite Functions
- Integrate OCR API (Google Vision, Tesseract)
- Auto-extract amount from receipt
- Pre-fill transaction form

### 4. Delete Old Images
```javascript
// When deleting transaction
if (transaction.image?.fileId) {
  await AppwriteStorageService.deleteFile(transaction.image.fileId);
}
StorageService.deleteTransaction(transactionId);
```

---

## 🎊 You're All Set!

Your Financial Tracker now has **professional-grade image upload** with:
- ✅ Appwrite cloud storage integration
- ✅ Auto-compression (save bandwidth!)
- ✅ Beautiful UI/UX
- ✅ Error handling
- ✅ Proper file management

**Start uploading your receipts!** 📸💰

---

## 📚 Resources

- **Appwrite Docs:** https://appwrite.io/docs
- **Appwrite Storage:** https://appwrite.io/docs/client/storage
- **browser-image-compression:** https://github.com/Donaldcwl/browser-image-compression
- **Support:** https://appwrite.io/discord

---

**Need Help?** Check the troubleshooting section or review the code comments in:
- `src/lib/appwrite.js`
- `src/utils/imageCompression.js`
- `src/components/ImageUpload.jsx`
