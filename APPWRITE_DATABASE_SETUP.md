# 🚀 Appwrite Database Setup - Step by Step Guide

## 📋 Quick Navigation

- [Prerequisites](#prerequisites)
- [Step 1: Create Database](#step-1-create-database)
- [Step 2: Create Collections](#step-2-create-collections)
- [Step 3: Setup Authentication](#step-3-setup-authentication)
- [Step 4: Update Code](#step-4-update-code)
- [Step 5: Migration](#step-5-migration)
- [Testing](#testing)

---

## Prerequisites

✅ **What you need:**
1. Appwrite account (free): https://cloud.appwrite.io
2. Project already created
3. `.env` file configured with Project ID
4. Basic understanding of databases

⏱️ **Estimated time:** 30-45 minutes

---

## Step 1: Create Database

### 1.1. Go to Databases Section

```
1. Login to Appwrite Console: https://cloud.appwrite.io/console
2. Select your project
3. Click "Databases" in left sidebar
4. Click "Create Database" button
```

### 1.2. Create Database

```
Database Name: financial_tracker
Database ID: financial_tracker (or use auto-generated)

Click "Create"
```

### 1.3. Copy Database ID

```
Copy the Database ID (you'll need this in .env)
Example: 64f2a8e9c3d1b5a4e8f7
```

**Update `.env`:**
```env
VITE_APPWRITE_DATABASE_ID=your_database_id_here
```

---

## Step 2: Create Collections

### 2.1. Collection: `users`

#### Create Collection:
```
1. Click "Create Collection"
2. Collection Name: users
3. Collection ID: users
4. Click "Create"
```

#### Add Attributes:
```
Click "Create Attribute" for each:

1. String: userId, Size: 36, Required: Yes
2. Email: email, Size: 255, Required: Yes
3. String: name, Size: 255, Required: Yes
4. DateTime: createdAt, Required: Yes
5. DateTime: updatedAt, Required: Yes
```

#### Create Indexes:
```
1. Index Name: userId_unique
   - Type: Unique
   - Attribute: userId

2. Index Name: email_unique
   - Type: Unique
   - Attribute: email
```

#### Set Permissions:
```
1. Click "Settings" tab
2. Scroll to "Permissions"
3. Add permissions:
   - Role: Any → Create (for registration)
   - Role: Users → Read, Update, Delete
   - Document Security: Enabled
```

---

### 2.2. Collection: `categories`

#### Create Collection:
```
Collection Name: categories
Collection ID: categories
```

#### Add Attributes:
```
1. String: categoryId, Size: 36, Required: Yes
2. String: userId, Size: 36, Required: Yes
3. String: name, Size: 100, Required: Yes
4. Enum: type, Elements: ["income","expense"], Required: Yes
5. String: icon, Size: 10, Required: Yes
6. String: color, Size: 20, Required: No
7. Boolean: isDefault, Required: Yes, Default: false
8. Integer: order, Required: Yes, Default: 0
9. DateTime: createdAt, Required: Yes
10. DateTime: updatedAt, Required: Yes
```

#### Create Indexes:
```
1. Index: categoryId_unique (Unique, categoryId)
2. Index: userId_idx (Key, userId)
3. Index: type_idx (Key, type)
4. Index: userId_type_idx (Key, userId + type)
```

#### Set Permissions:
```
Role: Users
- Create, Read, Update, Delete
Document Security: Enabled
Attribute: userId = $userId
```

---

### 2.3. Collection: `transactions`

#### Create Collection:
```
Collection Name: transactions
Collection ID: transactions
```

#### Add Attributes:
```
1. String: transactionId, Size: 36, Required: Yes
2. String: userId, Size: 36, Required: Yes
3. String: description, Size: 255, Required: Yes
4. Double: amount, Required: Yes
5. Enum: type, Elements: ["income","expense","transfer-in","transfer-out"], Required: Yes
6. String: categoryId, Size: 36, Required: Yes
7. String: cashAccountId, Size: 36, Required: No
8. DateTime: date, Required: Yes
9. String: imageFileId, Size: 36, Required: No
10. URL: imageUrl, Size: 500, Required: No
11. String: imageFileName, Size: 255, Required: No
12. Integer: imageSize, Required: No
13. String: transferTo, Size: 36, Required: No
14. String: transferFrom, Size: 36, Required: No
15. String: notes, Size: 1000, Required: No
16. String[]: tags, Required: No (Array)
17. DateTime: createdAt, Required: Yes
18. DateTime: updatedAt, Required: Yes
```

#### Create Indexes:
```
1. transactionId_unique (Unique, transactionId)
2. userId_idx (Key, userId)
3. type_idx (Key, type)
4. categoryId_idx (Key, categoryId)
5. cashAccountId_idx (Key, cashAccountId)
6. date_desc_idx (Key, date, Order: DESC)
7. createdAt_desc_idx (Key, createdAt, Order: DESC)
8. userId_date_idx (Key, userId + date)
9. userId_type_date_idx (Key, userId + type + date)
```

#### Set Permissions:
```
Role: Users
- Create, Read, Update, Delete
Attribute: userId = $userId
```

---

### 2.4. Collection: `cash_accounts`

#### Create Collection:
```
Collection Name: cash_accounts
Collection ID: cash_accounts
```

#### Add Attributes:
```
1. String: accountId, Size: 36, Required: Yes
2. String: userId, Size: 36, Required: Yes
3. String: name, Size: 100, Required: Yes
4. Enum: type, Elements: ["wallet","bank","cash","card","digital"], Required: Yes
5. Double: initialBalance, Required: Yes, Default: 0
6. Double: currentBalance, Required: Yes, Default: 0
7. String: currency, Size: 10, Required: Yes, Default: "IDR"
8. String: icon, Size: 10, Required: Yes, Default: "💰"
9. String: color, Size: 20, Required: No
10. Boolean: isActive, Required: Yes, Default: true
11. Integer: order, Required: Yes, Default: 0
12. DateTime: createdAt, Required: Yes
13. DateTime: updatedAt, Required: Yes
```

#### Create Indexes:
```
1. accountId_unique (Unique, accountId)
2. userId_idx (Key, userId)
3. type_idx (Key, type)
4. isActive_idx (Key, isActive)
5. userId_isActive_idx (Key, userId + isActive)
```

#### Set Permissions:
```
Role: Users
- Create, Read, Update, Delete
Attribute: userId = $userId
```

---

### 2.5. Collection: `budgets`

#### Create Collection:
```
Collection Name: budgets
Collection ID: budgets
```

#### Add Attributes:
```
1. String: budgetId, Size: 36, Required: Yes
2. String: userId, Size: 36, Required: Yes
3. String: categoryId, Size: 36, Required: Yes
4. Integer: year, Required: Yes
5. Integer: month, Required: Yes (1-12)
6. Double: amount, Required: Yes
7. Double: spent, Required: Yes, Default: 0
8. String: currency, Size: 10, Required: Yes, Default: "IDR"
9. Boolean: isActive, Required: Yes, Default: true
10. DateTime: createdAt, Required: Yes
11. DateTime: updatedAt, Required: Yes
```

#### Create Indexes:
```
1. budgetId_unique (Unique, budgetId)
2. userId_idx (Key, userId)
3. categoryId_idx (Key, categoryId)
4. year_idx (Key, year)
5. month_idx (Key, month)
6. userId_year_month_idx (Key, userId + year + month)
7. userId_cat_year_month_unique (Unique, userId + categoryId + year + month)
```

#### Set Permissions:
```
Role: Users
- Create, Read, Update, Delete
Attribute: userId = $userId
```

---

### 2.6. Collection: `settings`

#### Create Collection:
```
Collection Name: settings
Collection ID: settings
```

#### Add Attributes:
```
1. String: settingsId, Size: 36, Required: Yes
2. String: userId, Size: 36, Required: Yes
3. String: currency, Size: 10, Required: Yes, Default: "IDR"
4. String: currencySymbol, Size: 10, Required: Yes, Default: "Rp"
5. String: language, Size: 10, Required: Yes, Default: "id"
6. Enum: theme, Elements: ["light","dark","auto"], Required: Yes, Default: "light"
7. String: defaultCashAccountId, Size: 36, Required: No
8. Boolean: notificationsEnabled, Required: Yes, Default: true
9. DateTime: startDate, Required: Yes
10. String: preferences, Size: 5000, Required: No (JSON string)
11. DateTime: createdAt, Required: Yes
12. DateTime: updatedAt, Required: Yes
```

#### Create Indexes:
```
1. settingsId_unique (Unique, settingsId)
2. userId_unique (Unique, userId)
```

#### Set Permissions:
```
Role: Users
- Create, Read, Update, Delete
Attribute: userId = $userId
```

---

## Step 3: Setup Authentication

### 3.1. Enable Auth Methods

```
1. Go to "Auth" in sidebar
2. Go to "Settings" tab
3. Enable methods you want:
   ✓ Email/Password
   ✓ Magic URL (optional)
   ✓ OAuth (Google, GitHub, etc.) (optional)
```

### 3.2. Configure Session Settings

```
Session Length: 365 days (or your preference)
Security: Enable 2FA (optional)
```

### 3.3. Create Test User

```
1. Go to "Users" tab
2. Click "Create User"
3. Enter test credentials:
   - Email: test@example.com
   - Password: test123456
   - Name: Test User
4. Click "Create"
```

---

## Step 4: Update Code

### 4.1. Update `.env` File

```env
# Appwrite Configuration
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id
VITE_APPWRITE_BUCKET_ID=your_bucket_id

# Collection IDs (optional, if different from default)
VITE_APPWRITE_USERS_COLLECTION=users
VITE_APPWRITE_CATEGORIES_COLLECTION=categories
VITE_APPWRITE_TRANSACTIONS_COLLECTION=transactions
VITE_APPWRITE_CASH_ACCOUNTS_COLLECTION=cash_accounts
VITE_APPWRITE_BUDGETS_COLLECTION=budgets
VITE_APPWRITE_SETTINGS_COLLECTION=settings
```

### 4.2. Create Appwrite Database Service

Create file: `src/lib/appwriteDatabase.js`

```javascript
import { Client, Databases, Query } from 'appwrite';

const client = new Client()
    .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
    .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

const databases = new Databases(client);

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;

export { client, databases, DATABASE_ID, Query };
```

### 4.3. Update Authentication Service

Update `src/lib/appwrite.js`:

```javascript
import { Client, Account, ID } from 'appwrite';

const client = new Client()
    .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
    .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

const account = new Account(client);

const AuthService = {
    // Real Appwrite authentication
    isDemoMode: () => false,  // Change to false for real auth

    getCurrentUser: async () => {
        try {
            return await account.get();
        } catch (error) {
            return null;
        }
    },

    login: async ({ email, password }) => {
        try {
            return await account.createEmailPasswordSession(email, password);
        } catch (error) {
            throw error;
        }
    },

    register: async ({ email, password, name }) => {
        try {
            const user = await account.create(ID.unique(), email, password, name);
            // Auto login after register
            await account.createEmailPasswordSession(email, password);
            return user;
        } catch (error) {
            throw error;
        }
    },

    logout: async () => {
        try {
            await account.deleteSession('current');
            return true;
        } catch (error) {
            throw error;
        }
    }
};

export { AuthService, account, client };
```

---

## Step 5: Migration

### 5.1. Create Migration Script

Create file: `src/lib/migration.js`

```javascript
import { databases, DATABASE_ID } from './appwriteDatabase';
import { StorageService } from './storage';
import { ID } from 'appwrite';

export async function migrateToAppwrite(userId) {
    try {
        console.log('🚀 Starting migration for user:', userId);

        // 1. Migrate Categories
        await migrateCategories(userId);

        // 2. Migrate Cash Accounts
        await migrateCashAccounts(userId);

        // 3. Migrate Transactions
        await migrateTransactions(userId);

        // 4. Migrate Budgets
        await migrateBudgets(userId);

        // 5. Migrate Settings
        await migrateSettings(userId);

        console.log('✅ Migration completed successfully!');
        return { success: true };
    } catch (error) {
        console.error('❌ Migration failed:', error);
        return { success: false, error: error.message };
    }
}

async function migrateCategories(userId) {
    const categories = StorageService.getCategories();
    console.log(`📦 Migrating ${categories.length} categories...`);

    for (const cat of categories) {
        await databases.createDocument(
            DATABASE_ID,
            'categories',
            ID.unique(),
            {
                categoryId: cat.id,
                userId: userId,
                name: cat.name,
                type: cat.type,
                icon: cat.icon,
                color: cat.color || null,
                isDefault: cat.isDefault || false,
                order: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        );
    }
    console.log('✅ Categories migrated');
}

async function migrateTransactions(userId) {
    const transactions = StorageService.getTransactions();
    console.log(`📦 Migrating ${transactions.length} transactions...`);

    for (const txn of transactions) {
        await databases.createDocument(
            DATABASE_ID,
            'transactions',
            ID.unique(),
            {
                transactionId: txn.id,
                userId: userId,
                description: txn.description,
                amount: txn.amount,
                type: txn.type,
                categoryId: txn.categoryId,
                cashAccountId: txn.cashAccountId || null,
                date: txn.date,
                imageFileId: txn.image?.fileId || null,
                imageUrl: txn.image?.url || null,
                imageFileName: txn.image?.fileName || null,
                imageSize: txn.image?.size || null,
                transferTo: txn.transferTo || null,
                transferFrom: txn.transferFrom || null,
                notes: txn.notes || null,
                tags: txn.tags || [],
                createdAt: txn.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        );
    }
    console.log('✅ Transactions migrated');
}

async function migrateCashAccounts(userId) {
    const accounts = StorageService.getCashAccounts();
    console.log(`📦 Migrating ${accounts.length} cash accounts...`);

    for (const acc of accounts) {
        await databases.createDocument(
            DATABASE_ID,
            'cash_accounts',
            ID.unique(),
            {
                accountId: acc.id,
                userId: userId,
                name: acc.name,
                type: acc.type,
                initialBalance: acc.balance,
                currentBalance: acc.balance,
                currency: acc.currency || 'IDR',
                icon: acc.icon || '💰',
                color: acc.color || null,
                isActive: true,
                order: 0,
                createdAt: acc.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        );
    }
    console.log('✅ Cash accounts migrated');
}

async function migrateBudgets(userId) {
    // TODO: Implement budget migration
    console.log('✅ Budgets migrated (placeholder)');
}

async function migrateSettings(userId) {
    const settings = StorageService.getSettings();
    console.log('📦 Migrating settings...');

    await databases.createDocument(
        DATABASE_ID,
        'settings',
        ID.unique(),
        {
            settingsId: ID.unique(),
            userId: userId,
            currency: settings.currency || 'IDR',
            currencySymbol: settings.currencySymbol || 'Rp',
            language: settings.language || 'id',
            theme: settings.theme || 'light',
            defaultCashAccountId: settings.defaultCashAccountId || null,
            notificationsEnabled: settings.notifications || true,
            startDate: settings.startDate || new Date().toISOString(),
            preferences: JSON.stringify(settings.preferences || {}),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }
    );
    console.log('✅ Settings migrated');
}
```

### 5.2. Add Migration Button to Dashboard

Add to dashboard component:

```javascript
import { migrateToAppwrite } from '../lib/migration';

// In your component
const handleMigration = async () => {
    const user = await AuthService.getCurrentUser();
    if (!user) {
        toast.error('Please login first');
        return;
    }

    if (window.confirm('Migrate data to Appwrite? This cannot be undone.')) {
        toast.info('🚀 Starting migration...');
        const result = await migrateToAppwrite(user.$id);
        
        if (result.success) {
            toast.success('✅ Migration completed!');
        } else {
            toast.error(`❌ Migration failed: ${result.error}`);
        }
    }
};
```

---

## Testing

### Test 1: Create Test Data
```bash
1. Login to app
2. Create test categories
3. Create test cash accounts
4. Create test transactions
5. Verify data saved in localStorage
```

### Test 2: Run Migration
```bash
1. Click "Migrate to Appwrite" button
2. Wait for migration to complete
3. Check Appwrite Console
4. Verify all data migrated
```

### Test 3: Verify Data
```bash
1. Go to Appwrite Console
2. Check each collection
3. Verify document count
4. Verify data accuracy
```

### Test 4: Test CRUD Operations
```bash
1. Create new transaction
2. Update transaction
3. Delete transaction
4. Verify changes in Appwrite
```

---

## 🎯 Checklist

### Database Setup:
- [ ] Database created
- [ ] All 6 collections created
- [ ] All attributes added
- [ ] All indexes created
- [ ] All permissions set

### Code Updates:
- [ ] `.env` updated with Database ID
- [ ] `appwriteDatabase.js` created
- [ ] `appwrite.js` updated (real auth)
- [ ] `migration.js` created

### Testing:
- [ ] Test user created
- [ ] Test data created in localStorage
- [ ] Migration script tested
- [ ] Data verified in Appwrite
- [ ] CRUD operations working

### Documentation:
- [ ] DATABASE.md reviewed
- [ ] APPWRITE_DATABASE_SETUP.md reviewed
- [ ] Team informed of changes

---

## 🚀 You're Ready!

**Database setup complete!** Your Financial Tracker is now powered by Appwrite Database.

**Benefits:**
- ☁️ Cloud storage
- 🔄 Multi-device sync
- 🔐 Secure authentication
- 📊 Advanced queries
- ⚡ Real-time updates

**Next:** Update app code to use Appwrite Database instead of localStorage!
