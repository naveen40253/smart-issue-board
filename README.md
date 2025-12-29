# 🎯 Smart Issue Board

A full-stack issue tracking application built with **React** and **Firebase**. Create, manage, and track issues with intelligent filtering and enforced workflow rules.

**Live Features:**
- 🔐 User authentication (Sign up & Login)
- 📝 Create and manage issues
- 🔄 Smart status workflow (Open → In Progress → Done)
- 🎨 Filter issues by Status and Priority
- ✏️ Edit issue details
- 🗑️ Delete issues
- ⚠️ Duplicate issue detection
- 🚫 Enforce workflow rules (prevent shortcuts)

---

## 📸 How It Works

### 1. **Authentication** 
   - Sign up with email and password
   - Login with your credentials
   - Secure Firebase Authentication
   - Automatic logout option

### 2. **Dashboard**
   - View all your issues
   - See issue count
   - Filter by Status and Priority
   - Quick overview of all issues at a glance

### 3. **Create Issues**
   - Title (required)
   - Description
   - Priority: Low, Medium, High
   - Assigned To (optional)
   - Duplicate detection warns about similar titles
   - Auto-saves to Firebase

### 4. **Manage Issues**
   - **Edit**: Click ✏️ to modify any detail
   - **Change Status**: Open → In Progress → Done (enforced workflow)
   - **Delete**: Remove issues with confirmation
   - **View**: See who created it and when

### 5. **Smart Workflow Rules**
   - ✅ **Open** → Can move to "In Progress" or stay Open
   - ✅ **In Progress** → Can move to "Done", back to "Open", or stay
   - ✅ **Done** → Can reopen to "Open" or "In Progress"
   - ❌ **BLOCKED**: Cannot jump Open → Done directly
   - Shows error message: *"Cannot go directly from Open to Done. Please move to 'In Progress' first."*

---

## 🛠️ Tech Stack

### Frontend
- **React 18.2.0** - UI library with hooks (useState, useEffect)
- **React Router v6** - Page navigation
- **CSS** - Custom styling (no CSS framework)

### Backend & Database
- **Firebase Authentication** - Email/password login
- **Firestore** - Real-time NoSQL database
- **Firebase SDK** - Official Firebase libraries

### Development
- **Create React App** - Project scaffolding
- **npm** - Package manager
- **Webpack** - Module bundler (built into CRA)
- **ESLint** - Code quality checking

---

## 📦 Project Structure

```
smart-issue-board-v2/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   └── IssueCard.js          # Reusable issue display component
│   ├── pages/
│   │   ├── Login.js              # Login page
│   │   ├── Signup.js             # User registration
│   │   ├── Dashboard.js          # Main page with issues list
│   │   └── CreateIssue.js        # Issue creation form
│   ├── styles/
│   │   ├── Auth.css              # Login/Signup styling
│   │   ├── Dashboard.css         # Dashboard layout
│   │   ├── CreateIssue.css       # Form styling
│   │   └── IssueCard.css         # Issue card styling
│   ├── App.js                    # Main app with routing
│   ├── App.css                   # Global styles
│   ├── firebase.js               # Firebase configuration
│   ├── index.js                  # React entry point
│   └── index.css                 # Global styles
├── .env                          # Firebase config (not in Git)
├── package.json                  # Dependencies
└── README.md                     # This file
```

---

## 🔌 Firebase Setup

### 1. Create Firebase Project
1. Go to [firebase.google.com](https://firebase.google.com)
2. Click "Get Started"
3. Create new project
4. Enable Google Analytics (optional)

### 2. Enable Authentication
1. Go to **Authentication** → **Sign-in method**
2. Enable **Email/Password** provider
3. Save changes

### 3. Create Firestore Database
1. Go to **Firestore Database**
2. Click "Create Database"
3. Start in **Test Mode** (for development)
4. Choose region
5. Create collection `issues` (it will auto-create)

### 4. Get Configuration
1. Go to **Project Settings** (gear icon)
2. Under "General" tab, find your web app config
3. Copy these 6 values:
   - apiKey
   - authDomain
   - projectId
   - storageBucket
   - messagingSenderId
   - appId

### 5. Add to `.env` File
Create `.env` file in project root:
```
REACT_APP_API_KEY=your_api_key
REACT_APP_AUTH_DOMAIN=your_auth_domain
REACT_APP_PROJECT_ID=your_project_id
REACT_APP_STORAGE_BUCKET=your_storage_bucket
REACT_APP_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_APP_ID=your_app_id
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Firebase account

### Installation

1. **Navigate to project folder:**
   ```bash
   cd smart-issue-board-v2
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file** with Firebase config (see Firebase Setup above)

4. **Start development server:**
   ```bash
   npm start
   ```

5. **Open browser** to `http://localhost:3000`

### First Time Setup
1. **Sign up** with any email and password
2. **Click "+ Create Issue"** to start
3. **Create a test issue** with title and priority
4. **Test the features**: Edit, Delete, Change Status, Filter

---

## 📚 Key Concepts Explained

### State Management
```javascript
// Using hooks to manage component data
const [issues, setIssues] = useState([]);
const [loading, setLoading] = useState(false);
```

### Firebase Queries
```javascript
// Get issues created by current user
const issuesRef = collection(db, 'issues');
const q = query(issuesRef, where('createdBy', '==', user.email));
const snapshot = await getDocs(q);
```

### Status Transition Logic
```javascript
// Validate workflow
const isValidStatusTransition = (current, next) => {
  const allowed = {
    'Open': ['In Progress', 'Open'],
    'In Progress': ['Done', 'Open', 'In Progress'],
    'Done': ['Open', 'In Progress', 'Done'],
  };
  return allowed[current]?.includes(next) ?? false;
};
```

### Similarity Checking
```javascript
// Find duplicate issues by comparing lowercase titles
const similar = snapshot.docs.find(doc => 
  doc.data().title.toLowerCase() === newTitle.toLowerCase()
);
```

---

## 🗄️ Firestore Data Structure

### Issues Collection
```javascript
{
  id: "auto_generated_id",
  title: "Login button not working",
  description: "Users cannot click the login button",
  priority: "High",          // "Low", "Medium", "High"
  status: "Open",            // "Open", "In Progress", "Done"
  assignedTo: "John Doe",
  createdBy: "user@email.com",
  createdAt: {              // Firebase timestamp
    seconds: 1704067200,
    nanoseconds: 0
  }
}
```

---

## 🎯 Features & How They Work

### 1. Duplicate Detection
- When creating an issue, checks all existing issues
- Compares titles (case-insensitive)
- Shows warning: *"Similar issue found: 'Old Title'"*
- Prevents accidentally creating duplicate issues

### 2. Status Workflow Enforcement
- Prevents invalid status transitions
- Example: Can't go Open → Done directly
- Must follow: Open → In Progress → Done
- Can go backwards (reopen issues)
- Shows error message on invalid attempt

### 3. Filtering System
- **Status Filter**: Show Open, In Progress, Done, or All
- **Priority Filter**: Show Low, Medium, High, or All
- Combine filters (e.g., "High priority AND Open")
- Updates instantly when filter changes
- Shows count of filtered issues

### 4. Edit & Delete
- **Edit**: Click button to modify any field
- **Delete**: Confirm before removing (prevents accidents)
- **Save**: Updates Firestore immediately
- **Cancel**: Reverts changes without saving
- Refreshes list after any change

---

## 🔒 Security & Best Practices

### Authentication
- Passwords never stored in plaintext (Firebase handles this)
- Each user only sees their own issues
- Sessions persist across page refreshes
- Automatic logout option

### Database Rules (Test Mode)
```
// ⚠️ Test Mode: Anyone can read/write
// For Production, set rules:
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /issues/{issue} {
      allow read, write: if request.auth.uid != null 
        && resource.data.createdBy == request.auth.token.email;
    }
  }
}
```

### Environment Variables
- `.env` file contains sensitive Firebase keys
- Added to `.gitignore` (not committed to Git)
- Keys loaded at build time via `process.env.REACT_APP_*`

---

## 🐛 Troubleshooting

### **"Port 3000 already in use"**
- Another app is running on port 3000
- Solution: Kill the process or let npm use another port (3001, 3002, etc.)
  ```bash
  # Windows
  netstat -ano | findstr :3000
  taskkill /PID <PID> /F
  ```

### **"Firebase config is not defined"**
- Missing `.env` file or incorrect variable names
- Ensure `.env` has `REACT_APP_` prefix for each variable
- Restart dev server after adding `.env`

### **"No issues are showing"**
- Check if you're logged in
- Check if issues exist in Firestore (Firebase Console)
- Check browser console for errors (F12 → Console tab)

### **"Can't create issues"**
- Make sure Firestore database exists
- Check Firebase collection name is "issues" (lowercase)
- Check if logged-in user is properly detected

### **"Filters not working"**
- Try refreshing the page
- Check if "Status" and "Priority" fields match exactly (case-sensitive)
- Ensure filter dropdowns are set to "All" to see all issues

---

## 🚀 Deployment (Vercel)

### 1. Push code to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/smart-issue-board.git
git push -u origin main
```

### 2. Deploy to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Select your GitHub repo
4. Add Environment Variables (Firebase config from `.env`)
5. Click "Deploy"
6. Site is live! 🎉

### 3. Update Firebase Rules
Change Firestore rules from Test Mode to Production Mode (see Security section above)

---

## 📈 Future Improvements

### Short Term
- [ ] Add issue comments/notes
- [ ] Add issue attachments
- [ ] Search issues by keyword
- [ ] Sort issues (by date, priority, status)
- [ ] Assign multiple people to one issue
- [ ] Add due dates to issues
- [ ] Send notifications on status change

### Medium Term
- [ ] Add team/project support (multiple users)
- [ ] Add permissions (view-only, editor, admin)
- [ ] Add issue labels/tags
- [ ] Add issue history/activity log
- [ ] Add email notifications

### Long Term
- [ ] Add dashboard with analytics (charts, graphs)
- [ ] Add time tracking for issues
- [ ] Add integrations (GitHub, Slack, etc.)
- [ ] Add mobile app (React Native)
- [ ] Add dark mode

---

## 📝 Learning Resources

### React
- [Official React Docs](https://react.dev) - Hooks, State, Components
- [React Router](https://reactrouter.com) - Client-side routing
- Concepts: Components, Props, State, Effects, Hooks

### Firebase
- [Firebase Docs](https://firebase.google.com/docs) - Official documentation
- [Firestore Guide](https://firebase.google.com/docs/firestore) - Database queries
- [Auth Guide](https://firebase.google.com/docs/auth) - User authentication
- Concepts: Collections, Documents, Queries, Authentication

### What You Built
- **Components**: Reusable UI pieces (IssueCard)
- **Pages**: Full-page components (Login, Dashboard)
- **State**: Data management with hooks
- **Routing**: Page navigation with React Router
- **Authentication**: User login/signup with Firebase
- **Database**: CRUD operations with Firestore
- **Filtering**: Real-time data filtering
- **Validation**: Form validation and business rules

---

## 💡 Key Takeaways

✅ **Frontend**: React with hooks for managing state and side effects  
✅ **Backend**: Firebase for authentication and database  
✅ **Routing**: React Router for page navigation  
✅ **Database**: Firestore with queries and real-time updates  
✅ **Styling**: Custom CSS (no framework needed for simple apps)  
✅ **Workflow**: State management → Component rendering → User interaction  
✅ **Validation**: Both client-side (React) and server-side (Firestore rules)  

---

## 📄 License

This project is open source and available under the MIT License.

---

## 🤝 Support

Have questions or issues?
1. Check the Troubleshooting section above
2. Check browser console (F12 → Console)
3. Check Firebase Console for database errors
4. Review the code comments for explanations

---

## 🎉 Congratulations!

You've successfully built a full-stack issue tracking application! You now understand:
- How React components work
- How to use React hooks (useState, useEffect)
- How to connect to Firebase
- How to manage user authentication
- How to perform database operations (CRUD)
- How to implement filtering and validation
- How to enforce business rules

**Next Step**: Deploy to Vercel and share with others! 🚀

---

*Built with ❤️ using React & Firebase*
