# 🔧 Environment Variables Setup Guide

## 📝 Quick Setup (2 Menit)

### Step 1: Create .env File

```bash
# Option 1: Copy from template (recommended)
cp .env.example .env

# Option 2: Create manually
touch .env
```

### Step 2: Edit .env File

Open `.env` file and add your Appwrite credentials:

```env
# .env
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id_here
VITE_APPWRITE_BUCKET_ID=your_bucket_id_here
```

**Replace with actual values:**
```env
# Example with real IDs:
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=64f2a8e9c3d1b5a4e8f7
VITE_APPWRITE_BUCKET_ID=transaction-images-2024
```

### Step 3: Restart Server

**IMPORTANT:** Dev server must be restarted to load .env changes!

```bash
# Stop server (Ctrl+C or Cmd+C in terminal)

# Start again
npm run dev
```

---

## ✅ Verify Setup

### Check 1: File Exists
```bash
ls -la .env
# Should show: .env file
```

### Check 2: Values Loaded
Open browser console and run:
```javascript
console.log(import.meta.env.VITE_APPWRITE_PROJECT_ID);
// Should show your Project ID, not "YOUR_PROJECT_ID"
```

### Check 3: No Warning
```
Go to: Add Transaction
Check: NO "⚠️ Appwrite not configured" warning
```

---

## 🔒 Security Best Practices

### ✅ What's Safe:

1. **`.env` is in `.gitignore`**
   ```bash
   # Already configured - check:
   cat .gitignore | grep .env
   # Output: .env
   ```

2. **Never commit `.env`**
   ```bash
   git status
   # .env should NOT appear in changes
   ```

3. **Share `.env.example` only**
   ```bash
   # .env.example = template (safe to share)
   # .env = actual credentials (NEVER share)
   ```

### ❌ What NOT to Do:

- ❌ Don't commit `.env` to git
- ❌ Don't share `.env` file publicly
- ❌ Don't hardcode credentials in code
- ❌ Don't post `.env` in screenshots
- ❌ Don't store `.env` in public folders

---

## 🎯 Variable Naming Rules

### Vite Environment Variables:

**Must start with `VITE_`:**
```env
✅ VITE_APPWRITE_PROJECT_ID=abc123
❌ APPWRITE_PROJECT_ID=abc123         # Won't work!
```

**Why?**
- Vite only exposes variables starting with `VITE_`
- This prevents accidentally exposing sensitive backend vars
- Frontend code can safely access them via `import.meta.env`

---

## 📂 File Structure

```
your-project/
├── .env                    # ✅ Your actual credentials (gitignored)
├── .env.example            # ✅ Template (safe to commit)
├── .gitignore              # ✅ Contains .env (already configured)
├── src/
│   └── lib/
│       └── appwriteStorage.js  # ✅ Reads from import.meta.env
└── ...
```

---

## 🐛 Troubleshooting

### Problem 1: "Appwrite not configured" warning

**Symptoms:**
```
⚠️ Appwrite not configured. Please setup .env file
```

**Solution:**
```bash
# 1. Check .env exists
ls .env

# 2. Check .env content
cat .env
# Should have VITE_APPWRITE_PROJECT_ID=your_id

# 3. Verify no typos
# Variables must start with VITE_
# No quotes needed around values
# No spaces around =

# 4. Restart server
npm run dev
```

### Problem 2: Values not loading

**Check in browser console:**
```javascript
// Should show your ID:
console.log(import.meta.env.VITE_APPWRITE_PROJECT_ID);

// If shows undefined:
// 1. Variable doesn't start with VITE_
// 2. Server not restarted after .env changes
// 3. Typo in variable name
```

**Fix:**
```bash
# 1. Stop server (Ctrl+C)
# 2. Verify .env format:
cat .env

# 3. Restart server:
npm run dev

# 4. Hard refresh browser (Cmd+Shift+R / Ctrl+Shift+R)
```

### Problem 3: Git shows .env in changes

**If git tracks .env:**
```bash
# Remove from git (keeps local file)
git rm --cached .env

# Verify .gitignore has .env
echo ".env" >> .gitignore

# Commit .gitignore change
git add .gitignore
git commit -m "Add .env to gitignore"
```

---

## 💡 How It Works

### Code reads from .env:

**Before (hardcoded - not secure):**
```javascript
// ❌ Bad: credentials in code
const APPWRITE_CONFIG = {
    projectId: '64abc123def456',  // Visible in git!
    bucketId: 'my-bucket',
};
```

**After (environment variables - secure):**
```javascript
// ✅ Good: credentials in .env
const APPWRITE_CONFIG = {
    projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,
    bucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID,
};
```

### At build time:
```
Vite reads .env → Injects into import.meta.env → Available in code
```

### Production:
```
Different .env file per environment:
- .env.development (local dev)
- .env.staging (staging server)
- .env.production (production)
```

---

## 🎯 Example Workflow

### Developer A (You):
```bash
# 1. Clone project
git clone project-url

# 2. Copy template
cp .env.example .env

# 3. Add YOUR credentials
# Edit .env with your Appwrite IDs

# 4. Start dev
npm run dev

# 5. Test upload
# Works with YOUR Appwrite account
```

### Developer B (Team member):
```bash
# 1. Clone same project
git clone project-url

# 2. Copy template
cp .env.example .env

# 3. Add THEIR credentials
# Edit .env with their Appwrite IDs

# 4. Start dev
npm run dev

# 5. Test upload
# Works with THEIR Appwrite account
```

**Result:** Each developer uses their own credentials without conflicts!

---

## 📝 Checklist

### Setup Complete When:

```
✅ .env file created
✅ Values filled in (not placeholders)
✅ Variables start with VITE_
✅ Server restarted
✅ No "not configured" warning
✅ Upload test successful
✅ .env in .gitignore
✅ .env NOT in git status
```

---

## 🎊 You're Done!

Your environment variables are now properly configured:

- ✅ Secure (not in git)
- ✅ Flexible (easy to change)
- ✅ Team-friendly (each dev has own .env)
- ✅ Best practice (industry standard)

**Happy coding!** 🚀

---

## 📚 Related Files

- `.env` - Your actual credentials (never commit)
- `.env.example` - Template for others (safe to commit)
- `src/lib/appwriteStorage.js` - Reads env vars
- `APPWRITE_SETUP.md` - Full Appwrite setup guide
- `IMAGE_UPLOAD_FEATURE.md` - Feature documentation
