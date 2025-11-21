# 💰 Logic Cash & Budget - Financial Tracker

## 1. **Cash Account Logic**

### Cara Kerja:
```
Current Balance = Initial Balance + Total Income - Total Expense
```

### Detail:
- **Initial Balance**: Saldo awal saat account dibuat
- **Transactions**: Setiap transaksi (income/expense) terhubung ke cash account
- **Real-time Balance**: Dihitung dinamis dari semua transactions

### Contoh:
```javascript
// Cash Account: My Wallet
Initial Balance: Rp 1,000,000

Transactions:
+ Rp 500,000 (Salary - Income)
- Rp 200,000 (Food - Expense)
- Rp 100,000 (Transport - Expense)

Current Balance = 1,000,000 + 500,000 - 200,000 - 100,000 = Rp 1,200,000
```

---

## 2. **Budget Logic**

### Cara Kerja:
```
Budget Status = (Total Spent / Budget Amount) × 100%
```

### Status Levels:
- ✅ **Good** (0-79%): Di bawah budget
- ⚠️ **Warning** (80-99%): Mendekati limit
- 🔴 **Over** (100%+): Melebihi budget

### Perhitungan:
```javascript
// Category: Food
Budget: Rp 2,000,000/bulan

Current Month Spending:
- Rp 300,000 (Restaurant)
- Rp 500,000 (Groceries)
Total Spent: Rp 800,000

Percentage: 800,000 / 2,000,000 = 40% ✅ Good
Remaining: Rp 1,200,000
```

### Features:
- Per-category budgets (hanya expense categories)
- Monthly tracking
- Automatic status calculation
- Visual progress bars

---

## 3. **Transaction & Cash Account Integration**

### Flow:
1. User creates transaction (income/expense)
2. Select cash account untuk transaksi
3. Transaction tercatat dengan `cashAccountId`
4. Balance account otomatis update

### Data Structure:
```javascript
// Transaction
{
  id: "123",
  amount: 50000,
  type: "expense",
  categoryId: "cat1",
  cashAccountId: "acc1", // Link ke cash account
  description: "Lunch",
  date: "2024-01-01"
}

// Cash Account
{
  id: "acc1",
  name: "My Wallet",
  type: "wallet",
  initialBalance: 1000000,
  currency: "IDR"
}
```

---

## 4. **New Feature: Transfer Between Accounts** 🔄

### Konsep:
Transfer uang dari satu cash account ke account lainnya.

### Cara Kerja:
```
Source Account: -Amount
Destination Account: +Amount
```

### Implementation:
1. Pilih source account (dari mana)
2. Pilih destination account (ke mana)
3. Input amount transfer
4. Sistem create 2 transactions:
   - **Transfer Out** (source) - expense
   - **Transfer In** (destination) - income

### Contoh:
```javascript
// Transfer Rp 500,000 dari Wallet ke Bank

Before:
- Wallet: Rp 1,200,000
- Bank: Rp 5,000,000

Transfer: Rp 500,000

After:
- Wallet: Rp 700,000 (decreased)
- Bank: Rp 5,500,000 (increased)
```

### Benefits:
✅ Track movement antar accounts
✅ Maintain accurate balances
✅ Transfer history
✅ Multi-currency support
