# 💰 Financial Tracker - Personal Finance Management

A modern personal finance tracker with **receipt image upload** built with React, Vite, Tailwind CSS, and Appwrite.

## ✨ Features

- 📱 **Mobile-First Design**: Optimized for mobile devices with responsive design
- 🔐 **Demo Authentication**: Quick demo mode for testing (no signup required)
- 💰 **Transaction Management**: Track income and expenses with categories
- 💵 **Cash Account Management**: Multiple cash accounts with balance tracking
- 🔄 **Transfer Between Accounts**: Transfer money between your cash accounts
- 🎯 **Budget Tracking**: Set and monitor budgets by category
- 📊 **Dashboard**: Beautiful overview with charts and statistics
- 📸 **Receipt Image Upload**: Attach receipt photos to transactions (NEW!)
- 📦 **Auto Image Compression**: Automatic compression before upload (save bandwidth!)
- ☁️ **Cloud Storage**: Images stored in Appwrite cloud (2GB free)
- 🎨 **Modern UI/UX**: Glassmorphism design with smooth animations
- ⚡ **Fast Performance**: Built with Vite for lightning-fast experience

## 🛠️ Tech Stack

- **Frontend**: React 19.2.0
- **Build Tool**: Vite 7.2.2
- **Styling**: Tailwind CSS 4.1.17
- **Storage**: Appwrite Cloud Storage (for image upload)
- **Authentication**: Demo mode (localStorage)
- **Routing**: React Router DOM
- **Image Processing**: browser-image-compression
- **Development**: ESLint configured

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Appwrite account (for image upload feature - **optional**, 5 min setup)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd tracker
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. **(Optional) Setup Image Upload**:
   
   **If you want to upload receipt images:**
   
   - Create FREE Appwrite account at [cloud.appwrite.io](https://cloud.appwrite.io)
   - Create a project and storage bucket (5 minutes)
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` and add your Appwrite credentials:
     ```env
     VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
     VITE_APPWRITE_PROJECT_ID=your_project_id_here
     VITE_APPWRITE_BUCKET_ID=your_bucket_id_here
     ```
   
   **Detailed setup guide:** See [APPWRITE_SETUP.md](./APPWRITE_SETUP.md)
   
   **If you skip this:** App works fine, just can't upload images (all other features work!)

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/
│   ├── Login.jsx              # Login page
│   ├── Register.jsx           # Registration page
│   ├── Dashboard.jsx          # Main dashboard
│   ├── TransactionForm.jsx    # Add/edit transactions (with image upload)
│   ├── TransactionList.jsx    # List with image thumbnails
│   ├── CashManager.jsx        # Cash accounts management
│   ├── BudgetManager.jsx      # Budget tracking
│   ├── CategoryManager.jsx    # Category management
│   ├── TransferModal.jsx      # Transfer between accounts
│   ├── ImageUpload.jsx        # 📸 NEW: Image upload component
│   └── ui/                    # Reusable UI components
│       ├── Button.jsx
│       ├── Card.jsx
│       ├── Input.jsx
│       ├── Modal.jsx
│       ├── Toast.jsx
│       └── ...
├── lib/
│   ├── appwrite.js            # Auth service (demo mode)
│   ├── appwriteStorage.js     # 📸 NEW: Image upload service
│   ├── storage.js             # LocalStorage for data
│   └── currency.js            # Currency formatting
├── utils/
│   └── imageCompression.js    # 📸 NEW: Auto image compression
├── constants/
│   └── theme.js               # Design system (colors, gradients)
└── ...
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Authentication Flow

1. **Login**: Users can sign in with email and password
2. **Registration**: New users can create an account with name, email, and password
3. **Dashboard**: Authenticated users are redirected to a personalized dashboard
4. **Logout**: Users can securely log out of their account

## Mobile Responsiveness

The application is designed with a mobile-first approach:

- **Responsive Layout**: All components adapt to different screen sizes
- **Touch-Friendly**: Buttons and form inputs are optimized for touch interaction
- **Performance**: Optimized for mobile devices with fast loading times
- **Accessibility**: Follows WCAG guidelines for accessibility

## Form Validation

### Registration Form
- **Name**: Required field
- **Email**: Valid email format required
- **Password**: Minimum 8 characters
- **Confirm Password**: Must match the password field
- **Terms**: Must accept terms and conditions

### Login Form
- **Email**: Valid email format required
- **Password**: Required field

## Error Handling

The application includes comprehensive error handling:
- Form validation errors
- Authentication errors
- Network error handling
- User-friendly error messages

## Security Features

- **Password Validation**: Enforces strong password requirements
- **Session Management**: Secure session handling with Appwrite
- **Input Sanitization**: All user inputs are properly validated
- **Route Protection**: Protected routes for authenticated users only

## Customization

### Styling
The application uses Tailwind CSS for styling. You can customize:
- Colors in `tailwind.config.js`
- Component styles in individual component files
- Global styles in `src/index.css`

### Appwrite Configuration
Update the Appwrite configuration in `src/lib/appwrite.js` to connect to your own Appwrite project.

## Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run the linter: `npm run lint`
5. Commit your changes
6. Push to the branch
7. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, please open an issue in the repository or contact the development team.

## 📸 Image Upload Feature

### What's New:
- ✅ Upload receipt/invoice images for transactions
- ✅ **Auto-compress** images before upload (save 70-90% file size!)
- ✅ Cloud storage via Appwrite (2GB free)
- ✅ Image thumbnails in transaction list
- ✅ Lightbox for full-size view
- ✅ Auto-delete images when deleting transactions

### Setup (5 minutes):
1. Create FREE Appwrite account: https://cloud.appwrite.io
2. Create project & storage bucket
3. Copy `.env.example` to `.env`
4. Add your credentials to `.env`
5. Restart dev server: `npm run dev`

**Full Guide:** [APPWRITE_SETUP.md](./APPWRITE_SETUP.md)  
**Feature Docs:** [IMAGE_UPLOAD_FEATURE.md](./IMAGE_UPLOAD_FEATURE.md)  
**Environment Setup:** [ENV_SETUP_GUIDE.md](./ENV_SETUP_GUIDE.md)

### Compression Example:
```
Original:  5.2 MB JPEG
↓ Auto-compress
Result:    850 KB (saved 83%!)
```

---

## 📚 Documentation

- **[APPWRITE_SETUP.md](./APPWRITE_SETUP.md)** - Step-by-step Appwrite setup guide
- **[IMAGE_UPLOAD_FEATURE.md](./IMAGE_UPLOAD_FEATURE.md)** - Complete image upload feature guide
- **[ENV_SETUP_GUIDE.md](./ENV_SETUP_GUIDE.md)** - Environment variables setup
- **[TRANSFER_FEATURE.md](./TRANSFER_FEATURE.md)** - Transfer between accounts guide
- **[DEFAULT_CASH_ACCOUNT.md](./DEFAULT_CASH_ACCOUNT.md)** - Default account feature

---

## 🎯 Future Enhancements

- [ ] OCR to extract data from receipts
- [ ] Multiple images per transaction
- [ ] Export to CSV/PDF with images
- [ ] Dark mode support
- [ ] Multi-currency support
- [ ] Recurring transactions
- [ ] Mobile app version (React Native)
