# 🚀 Quick Start - Financial Tracker

## ⚡ 5-Minute Setup

### 1. Install & Run (1 minute)
```bash
npm install
npm run dev
```
→ Open http://localhost:5173  
→ Click "Try Demo" to start immediately!

---

## 📸 Add Image Upload (Optional - 5 minutes)

Want to attach receipt photos to transactions?

### Step 1: Create Appwrite Account (FREE)
```
→ Go to: https://cloud.appwrite.io/
→ Sign up (no credit card!)
→ Verify email
```

### Step 2: Create Project & Bucket
```
→ Create Project: "Financial Tracker"
→ Copy Project ID
→ Go to Storage → Create Bucket
→ Bucket name: "transaction-images"
→ Copy Bucket ID
```

### Step 3: Set Permissions
```
→ Open bucket → Settings
→ Permissions → Add:
  - Role: Any
  - ✓ Create, ✓ Read, ✓ Delete
→ Save
```

### Step 4: Setup .env
```bash
# Copy template
cp .env.example .env

# Edit .env file
nano .env  # or use any editor

# Add your credentials:
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=paste_your_project_id_here
VITE_APPWRITE_BUCKET_ID=paste_your_bucket_id_here
```

### Step 5: Restart Server
```bash
# Stop server (Ctrl+C)
# Restart:
npm run dev
```

### Step 6: Test Upload!
```
1. Dashboard → Add Transaction
2. Scroll to "Receipt Image (Optional)"
3. Upload an image
4. ✅ Done!
```

---

## 📚 Need Help?

- **Detailed Guide:** [APPWRITE_SETUP.md](./APPWRITE_SETUP.md)
- **Feature Docs:** [IMAGE_UPLOAD_FEATURE.md](./IMAGE_UPLOAD_FEATURE.md)
- **Environment Setup:** [ENV_SETUP_GUIDE.md](./ENV_SETUP_GUIDE.md)

---

## ✨ Features Available Now

Without Setup:
- ✅ Track income & expenses
- ✅ Multiple cash accounts
- ✅ Transfer between accounts
- ✅ Budget management
- ✅ Beautiful dashboard

With Image Upload Setup:
- ✅ All above +
- ✅ Attach receipt photos
- ✅ Auto-compress images
- ✅ Cloud storage (2GB free)
- ✅ View images anytime

---

## 🎯 Usage Examples

### Add Transaction
```
1. Click "Add Transaction"
2. Fill in details
3. (Optional) Upload receipt photo
4. Save!
```

### Create Cash Account
```
1. Go to "Cash" tab
2. Click "Add Cash Account"
3. Enter name, type, balance
4. Save!
```

### Transfer Money
```
1. Go to "Cash" tab
2. Click "Transfer" button
3. Select From/To accounts
4. Enter amount
5. Confirm!
```

### Set Default Account
```
1. Go to "Cash" tab
2. Click ⭐ star button on account
3. Now auto-selected in transactions!
```

---

## 🎊 You're Ready!

**Start tracking your finances now!** 💰📊

**Questions?** Check the documentation in the project folder.
