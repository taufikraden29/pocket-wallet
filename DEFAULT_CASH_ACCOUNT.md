# ⭐ Default Cash Account Feature

## ✨ New Feature: Set Default Cash Account

### 🎯 Problem Solved:
❌ **Before:** Harus pilih cash account setiap kali tambah transaksi
✅ **After:** Set default cash account, auto-selected saat tambah transaksi

---

## 🎨 Features

### 1. **Set as Default**
- ⭐ Star button di setiap cash account card
- Click untuk set/unset default
- Visual indicator dengan badge "⭐ Default"
- Toast notification saat update

### 2. **Auto-Selection**
- Default account otomatis terpilih di transaction form
- Hanya berlaku untuk transaksi baru
- Edit transaction tidak terpengaruh
- Bisa diganti manual jika perlu

### 3. **Visual Indicators**
- ⭐ Badge "Default" di cash account card
- ⭐ Star icon di dropdown transaction form
- Star button berubah warna (yellow) saat active
- Helper text yang contextual

---

## 📱 How to Use

### **Set Default Account:**

**Step 1:** Go to Cash section

**Step 2:** Find account yang ingin dijadikan default
```
┌─────────────────────────────┐
│ 👛 My Wallet                │
│ Balance: Rp 1,000,000       │
│ [⭐] [✏️] [🗑️]              │ ← Click star
└─────────────────────────────┘
```

**Step 3:** Click star button (⭐)
```
Toast: "My Wallet set as default account ⭐"
```

**Step 4:** Badge muncul
```
┌─────────────────────────────┐
│ 👛 My Wallet ⭐ Default     │
│ Balance: Rp 1,000,000       │
└─────────────────────────────┘
```

### **Unset Default:**
Click star button lagi pada default account
```
Toast: "Default account removed"
```

---

## 🔄 Transaction Flow with Default

### **Before (Manual):**
```
1. Click "Add Transaction"
2. Fill description: "Lunch"
3. Fill amount: Rp 50,000
4. Select type: Expense
5. Select category: Food
6. Select cash account: My Wallet ← MANUAL
7. Save
```

### **After (Auto with Default):**
```
1. Click "Add Transaction"
2. Fill description: "Lunch"
3. Fill amount: Rp 50,000
4. Select type: Expense
5. Select category: Food
6. Cash account: My Wallet ⭐ ← AUTO-SELECTED!
7. Save
```

**Time Saved:** 1 click per transaction! 🎉

---

## 💾 Storage

### **Settings Object:**
```javascript
{
  currency: 'IDR',
  language: 'id',
  theme: 'light',
  defaultCashAccountId: 'wallet-123'  // ⭐ NEW
}
```

### **Storage Methods:**
```javascript
// Get default account
const defaultId = StorageService.getDefaultCashAccount();

// Set default account
StorageService.setDefaultCashAccount('account-id');

// Clear default
StorageService.clearDefaultCashAccount();
```

---

## 🎯 Use Cases

### Use Case 1: Daily User
```
User: "I mostly use My Wallet for daily transactions"

Solution:
1. Set "My Wallet" as default
2. Every new transaction auto-selects My Wallet
3. Only change when using bank/card
```

### Use Case 2: Multiple Cards
```
User: "I have wallet, bank, and credit card"

Solution:
1. Set most-used account as default (e.g., Bank)
2. New transactions default to Bank
3. Manually select Wallet or Card when needed
```

### Use Case 3: No Preference
```
User: "I don't want default, I'll choose manually"

Solution:
1. Don't set any default (leave star unselecte
