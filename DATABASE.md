# 🗄️ Appwrite Database Schema - Financial Tracker

## 📋 Overview

Dokumentasi lengkap untuk migrasi dari **localStorage** ke **Appwrite Database**.

**Current:** Semua data disimpan di localStorage (browser only)  
**Target:** Migrasi ke Appwrite Database (cloud, multi-device sync)

---

## 🎯 Benefits Migrasi ke Appwrite

| Feature | localStorage | Appwrite Database |
|---------|-------------|-------------------|
| **Storage** | Browser only | Cloud storage ☁️ |
| **Sync** | No sync | Multi-device sync ✅ |
| **Backup** | Manual | Auto backup ✅ |
| **Capacity** | ~5-10 MB | Unlimited (plan based) |
| **Queries** | Manual filter | Built-in queries ✅ |
| **Real-time** | No | Real-time updates ✅ |
| **Security** | No auth | User authentication ✅ |
| **Relationships** | Manual | Built-in relations ✅ |

---

## 📊 Database Structure

### **Database Name:** `financial_tracker`

**Collections to Create:**
1. ✅ **users** - User profiles
2. ✅ **categories** - Transaction categories
3. ✅ **transactions** - Income/Expense transactions
4. ✅ **cash_accounts** - Cash/Bank accounts
5. ✅ **budgets** - Monthly budgets
6. ✅ **settings** - User settings

---

## 📁 Collection 1: `users`

**Purpose:** Store user profiles and metadata

### Attributes:

| Attribute | Type | Size | Required | Default | Index |
|-----------|------|------|----------|---------|-------|
| `userId` | String | 36 | ✅ Yes | - | Unique ✅ |
| `email` | Email | 255 | ✅ Yes | - | Unique ✅ |
| `name` | String | 255 | ✅ Yes | - | - |
| `createdAt` | DateTime | - | ✅ Yes | now() | - |
| `updatedAt` | DateTime | - | ✅ Yes | now() | - |

### Permissions:
```javascript
// Read: User can read their own data
read: ["user:{userId}"]

// Write: User can update their own data
write: ["user:{userId}"]

// Create: Anyone can create (registration)
create: ["any"]

// Delete: User can delete their own account
delete: ["user:{userId}"]
```

### Indexes:
- `userId` (Unique, Key)
- `email` (Unique)

---

## 📁 Collection 2: `categories`

**Purpose:** Transaction categories (Income/Expense)

### Attributes:

| Attribute | Type | Size | Required | Default | Index |
|-----------|------|------|----------|---------|-------|
| `categoryId` | String | 36 | ✅ Yes | - | Unique ✅ |
| `userId` | String | 36 | ✅ Yes | - | Index ✅ |
| `name` | String | 100 | ✅ Yes | - | - |
| `type` | Enum | - | ✅ Yes | - | Index ✅ |
| `icon` | String | 10 | ✅ Yes | - | - |
| `color` | String | 20 | ❌ No | null | - |
| `isDefault` | Boolean | - | ✅ Yes | false | - |
| `order` | Integer | - | ✅ Yes | 0 | - |
| `createdAt` | DateTime | - | ✅ Yes | now() | - |
| `updatedAt` | DateTime | - | ✅ Yes | now() | - |

### Enum Values:
- **type:** `["income", "expense"]`

### Permissions:
```javascript
read: ["user:{userId}"]
write: ["user:{userId}"]
create: ["user:{userId}"]
delete: ["user:{userId}"]
```

### Indexes:
- `categoryId` (Unique, Key)
- `userId` (Index)
- `type` (Index)
- Composite: `userId + type` (for filtering by user and type)

### Relationships:
- **One-to-Many** with `transactions`
- Each category can have multiple transactions

### Example Data:
```json
{
  "categoryId": "cat_income_salary",
  "userId": "user123",
  "name": "Salary",
  "type": "income",
  "icon": "💼",
  "color": "#22c55e",
  "isDefault": true,
  "order": 1,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

---

## 📁 Collection 3: `transactions`

**Purpose:** Income, Expense, and Transfer transactions

### Attributes:

| Attribute | Type | Size | Required | Default | Index |
|-----------|------|------|----------|---------|-------|
| `transactionId` | String | 36 | ✅ Yes | - | Unique ✅ |
| `userId` | String | 36 | ✅ Yes | - | Index ✅ |
| `description` | String | 255 | ✅ Yes | - | - |
| `amount` | Double | - | ✅ Yes | - | Index ✅ |
| `type` | Enum | - | ✅ Yes | - | Index ✅ |
| `categoryId` | String | 36 | ✅ Yes | - | Index ✅ |
| `cashAccountId` | String | 36 | ❌ No | null | Index ✅ |
| `date` | DateTime | - | ✅ Yes | - | Index ✅ |
| `imageFileId` | String | 36 | ❌ No | null | - |
| `imageUrl` | URL | 500 | ❌ No | null | - |
| `imageFileName` | String | 255 | ❌ No | null | - |
| `imageSize` | Integer | - | ❌ No | null | - |
| `transferTo` | String | 36 | ❌ No | null | - |
| `transferFrom` | String | 36 | ❌ No | null | - |
| `notes` | String | 1000 | ❌ No | null | - |
| `tags` | String[] | - | ❌ No | [] | - |
| `createdAt` | DateTime | - | ✅ Yes | now() | Index ✅ |
| `updatedAt` | DateTime | - | ✅ Yes | now() | - |

### Enum Values:
- **type:** `["income", "expense", "transfer-in", "transfer-out"]`

### Permissions:
```javascript
read: ["user:{userId}"]
write: ["user:{userId}"]
create: ["user:{userId}"]
delete: ["user:{userId}"]
```

### Indexes:
- `transactionId` (Unique, Key)
- `userId` (Index)
- `type` (Index)
- `categoryId` (Index)
- `cashAccountId` (Index)
- `date` (Index, Descending)
- `amount` (Index)
- `createdAt` (Index, Descending)
- Composite: `userId + date` (for date range queries)
- Composite: `userId + type + date` (for filtering by type and date)

### Relationships:
- **Many-to-One** with `users` (via userId)
- **Many-to-One** with `categories` (via categoryId)
- **Many-to-One** with `cash_accounts` (via cashAccountId)

### Example Data:
```json
{
  "transactionId": "txn_123",
  "userId": "user123",
  "description": "Lunch at restaurant",
  "amount": 50000,
  "type": "expense",
  "categoryId": "cat_food",
  "cashAccountId": "acc_wallet",
  "date": "2024-01-15T12:30:00.000Z",
  "imageFileId": "64abc...xyz",
  "imageUrl": "https://cloud.appwrite.io/v1/storage/...",
  "imageFileName": "receipt.jpg",
  "imageSize": 245678,
  "transferTo": null,
  "transferFrom": null,
  "notes": "Business lunch meeting",
  "tags": ["food", "business"],
  "createdAt": "2024-01-15T12:30:00.000Z",
  "updatedAt": "2024-01-15T12:30:00.000Z"
}
```

---

## 📁 Collection 4: `cash_accounts`

**Purpose:** Cash/Bank accounts management

### Attributes:

| Attribute | Type | Size | Required | Default | Index |
|-----------|------|------|----------|---------|-------|
| `accountId` | String | 36 | ✅ Yes | - | Unique ✅ |
| `userId` | String | 36 | ✅ Yes | - | Index ✅ |
| `name` | String | 100 | ✅ Yes | - | - |
| `type` | Enum | - | ✅ Yes | - | Index ✅ |
| `initialBalance` | Double | - | ✅ Yes | 0 | - |
| `currentBalance` | Double | - | ✅ Yes | 0 | - |
| `currency` | String | 10 | ✅ Yes | IDR | - |
| `icon` | String | 10 | ✅ Yes | 💰 | - |
| `color` | String | 20 | ❌ No | null | - |
| `isActive` | Boolean | - | ✅ Yes | true | Index ✅ |
| `order` | Integer | - | ✅ Yes | 0 | - |
| `createdAt` | DateTime | - | ✅ Yes | now() | - |
| `updatedAt` | DateTime | - | ✅ Yes | now() | - |

### Enum Values:
- **type:** `["wallet", "bank", "cash", "card", "digital"]`

### Permissions:
```javascript
read: ["user:{userId}"]
write: ["user:{userId}"]
create: ["user:{userId}"]
delete: ["user:{userId}"]
```

### Indexes:
- `accountId` (Unique, Key)
- `userId` (Index)
- `type` (Index)
- `isActive` (Index)
- Composite: `userId + isActive` (for active accounts)

### Relationships:
- **One-to-Many** with `transactions`
- Each account can have multiple transactions

### Example Data:
```json
{
  "accountId": "acc_wallet",
  "userId": "user123",
  "name": "My Wallet",
  "type": "wallet",
  "initialBalance": 1000000,
  "currentBalance": 850000,
  "currency": "IDR",
  "icon": "👛",
  "color": "#3b82f6",
  "isActive": true,
  "order": 1,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-15T12:30:00.000Z"
}
```

---

## 📁 Collection 5: `budgets`

**Purpose:** Monthly budget tracking by category

### Attributes:

| Attribute | Type | Size | Required | Default | Index |
|-----------|------|------|----------|---------|-------|
| `budgetId` | String | 36 | ✅ Yes | - | Unique ✅ |
| `userId` | String | 36 | ✅ Yes | - | Index ✅ |
| `categoryId` | String | 36 | ✅ Yes | - | Index ✅ |
| `year` | Integer | - | ✅ Yes | - | Index ✅ |
| `month` | Integer | - | ✅ Yes | - | Index ✅ |
| `amount` | Double | - | ✅ Yes | - | - |
| `spent` | Double | - | ✅ Yes | 0 | - |
| `currency` | String | 10 | ✅ Yes | IDR | - |
| `isActive` | Boolean | - | ✅ Yes | true | - |
| `createdAt` | DateTime | - | ✅ Yes | now() | - |
| `updatedAt` | DateTime | - | ✅ Yes | now() | - |

### Permissions:
```javascript
read: ["user:{userId}"]
write: ["user:{userId}"]
create: ["user:{userId}"]
delete: ["user:{userId}"]
```

### Indexes:
- `budgetId` (Unique, Key)
- `userId` (Index)
- `categoryId` (Index)
- `year` (Index)
- `month` (Index)
- Composite: `userId + year + month` (for monthly budgets)
- Composite: `userId + categoryId + year + month` (Unique per category/month)

### Relationships:
- **Many-to-One** with `users` (via userId)
- **Many-to-One** with `categories` (via categoryId)

### Example Data:
```json
{
  "budgetId": "bdg_food_jan2024",
  "userId": "user123",
  "categoryId": "cat_food",
  "year": 2024,
  "month": 1,
  "amount": 2000000,
  "spent": 1500000,
  "currency": "IDR",
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-15T12:30:00.000Z"
}
```

---

## 📁 Collection 6: `settings`

**Purpose:** User preferences and settings

### Attributes:

| Attribute | Type | Size | Required | Default | Index |
|-----------|------|------|----------|---------|-------|
| `settingsId` | String | 36 | ✅ Yes | - | Unique ✅ |
| `userId` | String | 36 | ✅ Yes | - | Unique ✅ |
| `currency` | String | 10 | ✅ Yes | IDR | - |
| `currencySymbol` | String | 10 | ✅ Yes | Rp | - |
| `language` | String | 10 | ✅ Yes | id | - |
| `theme` | Enum | - | ✅ Yes | light | - |
| `defaultCashAccountId` | String | 36 | ❌ No | null | - |
| `notificationsEnabled` | Boolean | - | ✅ Yes | true | - |
| `startDate` | DateTime | - | ✅ Yes | now() | - |
| `preferences` | String | 5000 | ❌ No | {} | - |
| `createdAt` | DateTime | - | ✅ Yes | now() | - |
| `updatedAt` | DateTime | - | ✅ Yes | now() | - |

### Enum Values:
- **theme:** `["light", "dark", "auto"]`

### Permissions:
```javascript
read: ["user:{userId}"]
write: ["user:{userId}"]
create: ["user:{userId}"]
delete: ["user:{userId}"]
```

### Indexes:
- `settingsId` (Unique, Key)
- `userId` (Unique, Index)

### Relationships:
- **One-to-One** with `users` (via userId)

### Example Data:
```json
{
  "settingsId": "set_user123",
  "userId": "user123",
  "currency": "IDR",
  "currencySymbol": "Rp",
  "language": "id",
  "theme": "light",
  "defaultCashAccountId": "acc_wallet",
  "notificationsEnabled": true,
  "startDate": "2024-01-01T00:00:00.000Z",
  "preferences": "{\"showBalance\":true,\"chartType\":\"line\"}",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-15T12:30:00.000Z"
}
```

---

## 🔐 Security & Permissions

### Permission Strategy:

**1. User-Level Isolation:**
```javascript
// Each user can only access their own data
read: ["user:{userId}"]
write: ["user:{userId}"]
```

**2. Collection-Level Rules:**
```javascript
// Categories
read: ["user:{userId}"]
create: ["user:{userId}"]
update: ["user:{userId}"]
delete: ["user:{userId}"]

// Transactions
read: ["user:{userId}"]
create: ["user:{userId}"]
update: ["user:{userId}"]
delete: ["user:{userId}"]

// Cash Accounts
read: ["user:{userId}"]
create: ["user:{userId}"]
update: ["user:{userId}"]
delete: ["user:{userId}"]

// Budgets
read: ["user:{userId}"]
create: ["user:{userId}"]
update: ["user:{userId}"]
delete: ["user:{userId}"]

// Settings
read: ["user:{userId}"]
create: ["user:{userId}"]
update: ["user:{userId}"]
delete: ["user:{userId}"]
```

**3. Document-Level Security:**
- Setiap document memiliki `userId` field
- Query selalu filter by `userId`
- Appwrite automatically enforces permissions

---

## 📈 Relationships Diagram

```
┌─────────┐
│  users  │
└────┬────┘
     │
     ├──────────────┐
     │              │
     ▼              ▼
┌──────────┐   ┌──────────┐
│categories│   │ settings │
└────┬─────┘   └──────────┘
     │              (1:1)
     │
     ▼
┌─────────────┐      ┌───────────────┐
│transactions │◄─────┤ cash_accounts │
└─────────────┘      └───────────────┘
     ▲                      (1:N)
     │
     │
┌─────────┐
│ budgets │
└─────────┘
```

**Legend:**
- `1:1` - One to One
- `1:N` - One to Many
- `N:1` - Many to One

---

## 🚀 Setup Instructions

### Step 1: Create Database

```bash
1. Go to: https://cloud.appwrite.io/console
2. Select your project
3. Go to "Databases"
4. Click "Create Database"
5. Name: "financial_tracker"
6. Database ID: "financial_tracker" (or auto-generate)
7. Click "Create"
```

### Step 2: Create Collections

For each collection above:

```bash
1. Click "Create Collection"
2. Collection Name: (e.g., "transactions")
3. Collection ID: (e.g., "transactions")
4. Click "Create"
```

### Step 3: Add Attributes

For each collection, add attributes as specified in tables above:

```bash
1. Open collection
2. Go to "Attributes" tab
3. Click "Create Attribute"
4. Select type (String, Integer, Boolean, etc.)
5. Fill in details:
   - Attribute Key
   - Size (for String)
   - Required (Yes/No)
   - Default value
   - Array (if applicable)
6. Click "Create"
7. Repeat for all attributes
```

### Step 4: Create Indexes

For each index specified:

```bash
1. Go to "Indexes" tab
2. Click "Create Index"
3. Select attributes
4. Choose type (Key, Unique, Fulltext)
5. Click "Create"
```

### Step 5: Set Permissions

For each collection:

```bash
1. Go to "Settings" tab
2. Scroll to "Permissions"
3. Click "Add Role"
4. Select "Users"
5. Check permissions:
   ✓ Create
   ✓ Read
   ✓ Update
   ✓ Delete
6. Add attribute filter: userId = $userId
7. Click "Update"
```

---

## 📝 Migration Script

### Example: Migrate from localStorage

```javascript
// src/lib/migrateToAppwrite.js

import { databases } from './appwrite';
import { StorageService } from './storage';

const DATABASE_ID = 'financial_tracker';

async function migrateTransactions(userId) {
    const localTransactions = StorageService.getTransactions();
    
    for (const transaction of localTransactions) {
        try {
            await databases.createDocument(
                DATABASE_ID,
                'transactions',
                transaction.id,
                {
                    userId: userId,
                    transactionId: transaction.id,
                    description: transaction.description,
                    amount: transaction.amount,
                    type: transaction.type,
                    categoryId: transaction.categoryId,
                    cashAccountId: transaction.cashAccountId || null,
                    date: transaction.date,
                    imageFileId: transaction.image?.fileId || null,
                    imageUrl: transaction.image?.url || null,
                    imageFileName: transaction.image?.fileName || null,
                    imageSize: transaction.image?.size || null,
                    transferTo: transaction.transferTo || null,
                    transferFrom: transaction.transferFrom || null,
                    notes: transaction.notes || null,
                    tags: transaction.tags || [],
                    createdAt: transaction.createdAt || new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            );
            console.log(`✅ Migrated transaction: ${transaction.id}`);
        } catch (error) {
            console.error(`❌ Failed to migrate transaction: ${transaction.id}`, error);
        }
    }
}

async function migrateCashAccounts(userId) {
    const localAccounts = StorageService.getCashAccounts();
    
    for (const account of localAccounts) {
        try {
            await databases.createDocument(
                DATABASE_ID,
                'cash_accounts',
                account.id,
                {
                    userId: userId,
                    accountId: account.id,
                    name: account.name,
                    type: account.type,
                    initialBalance: account.balance,
                    currentBalance: account.balance,
                    currency: account.currency || 'IDR',
                    icon: account.icon || '💰',
                    color: account.color || null,
                    isActive: true,
                    order: 0,
                    createdAt: account.createdAt || new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            );
            console.log(`✅ Migrated cash account: ${account.id}`);
        } catch (error) {
            console.error(`❌ Failed to migrate cash account: ${account.id}`, error);
        }
    }
}

async function migrateAll(userId) {
    console.log('🚀 Starting migration...');
    
    await migrateTransactions(userId);
    await migrateCashAccounts(userId);
    // Add more migrations...
    
    console.log('✅ Migration complete!');
}

export { migrateAll };
```

---

## 🎯 Queries Examples

### Get User Transactions
```javascript
import { databases, Query } from './appwrite';

const transactions = await databases.listDocuments(
    'financial_tracker',
    'transactions',
    [
        Query.equal('userId', userId),
        Query.orderDesc('date'),
        Query.limit(100)
    ]
);
```

### Get Transactions by Date Range
```javascript
const transactions = await databases.listDocuments(
    'financial_tracker',
    'transactions',
    [
        Query.equal('userId', userId),
        Query.greaterThanEqual('date', '2024-01-01'),
        Query.lessThanEqual('date', '2024-01-31'),
        Query.orderDesc('date')
    ]
);
```

### Get Expenses by Category
```javascript
const expenses = await databases.listDocuments(
    'financial_tracker',
    'transactions',
    [
        Query.equal('userId', userId),
        Query.equal('type', 'expense'),
        Query.equal('categoryId', categoryId),
        Query.orderDesc('date')
    ]
);
```

### Get Active Cash Accounts
```javascript
const accounts = await databases.listDocuments(
    'financial_tracker',
    'cash_accounts',
    [
        Query.equal('userId', userId),
        Query.equal('isActive', true),
        Query.orderAsc('order')
    ]
);
```

### Get Monthly Budget
```javascript
const budgets = await databases.listDocuments(
    'financial_tracker',
    'budgets',
    [
        Query.equal('userId', userId),
        Query.equal('year', 2024),
        Query.equal('month', 1)
    ]
);
```

---

## 📊 Storage Estimates

### Sample Data Calculations:

**1 Transaction:** ~500 bytes
- 1000 transactions = ~500 KB

**1 Category:** ~200 bytes
- 50 categories = ~10 KB

**1 Cash Account:** ~300 bytes
- 20 accounts = ~6 KB

**1 Budget:** ~250 bytes
- 100 budgets = ~25 KB

**1 Settings:** ~500 bytes

**Total for 1 User (estimate):**
- 1000 transactions + 50 categories + 20 accounts + 100 budgets + settings
- = **~550 KB per user**

**Appwrite Free Plan:** 2GB database  
**= ~3,600 users** with full data

---

## ✅ Checklist

### Database Setup:
- [ ] Create database "financial_tracker"
- [ ] Create collection "users"
- [ ] Create collection "categories"
- [ ] Create collection "transactions"
- [ ] Create collection "cash_accounts"
- [ ] Create collection "budgets"
- [ ] Create collection "settings"

### Attributes Setup:
- [ ] Add all attributes to each collection
- [ ] Set required/optional correctly
- [ ] Set default values
- [ ] Set data types correctly

### Indexes Setup:
- [ ] Create unique indexes
- [ ] Create regular indexes
- [ ] Create composite indexes
- [ ] Test query performance

### Permissions Setup:
- [ ] Set read permissions
- [ ] Set create permissions
- [ ] Set update permissions
- [ ] Set delete permissions
- [ ] Test user isolation

### Migration:
- [ ] Create migration script
- [ ] Test with sample data
- [ ] Backup localStorage data
- [ ] Run full migration
- [ ] Verify all data migrated

### Testing:
- [ ] Test CRUD operations
- [ ] Test queries
- [ ] Test relationships
- [ ] Test permissions
- [ ] Test real-time updates

---

## 🎉 Summary

**Database:** `financial_tracker`

**Collections:**
1. ✅ `users` (1 per user)
2. ✅ `categories` (~50 per user)
3. ✅ `transactions` (~1000+ per user)
4. ✅ `cash_accounts` (~20 per user)
5. ✅ `budgets` (~100 per user)
6. ✅ `settings` (1 per user)

**Total Attributes:** ~80 attributes across all collections

**Indexes:** ~25 indexes for optimal performance

**Benefits:**
- ☁️ Cloud storage
- 🔄 Multi-device sync
- 🔐 Secure with authentication
- 📊 Advanced queries
- ⚡ Real-time updates
- 💾 Auto backup

**Next Steps:**
1. Setup Appwrite database
2. Create collections
3. Add attributes & indexes
4. Set permissions
5. Migrate data
6. Update app code to use Appwrite SDK

---

**Ready to migrate!** 🚀

**Need help?** Check Appwrite docs: https://appwrite.io/docs/databases
