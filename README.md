# Power Outages Dashboard

A React + Vite application that displays power outage data with Firebase Authentication.

## Features

- **Firebase Authentication**: Secure login using email/password via FirebaseUI
- **Power Outages Dashboard**: Visualize weekly power outage data with interactive charts
- **Responsive Design**: Works on desktop and mobile devices

## Recent Changes

### Firebase Authentication with Email Sign-In

The application now requires users to sign in before accessing the dashboard. Authentication is implemented using Firebase and FirebaseUI with email/password authentication.

**Files Added/Modified:**
- `src/firebase.js` - Firebase configuration and initialization
- `src/components/Login.jsx` - Login page component using FirebaseUI
- `src/components/Login.css` - Styling for the login page
- `src/App.jsx` - Updated to include authentication flow
- `src/App.css` - Added styles for user info and sign-out button

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Navigate to **Project Settings** → **Your apps** → **Web app**
4. Copy your Firebase configuration
5. Open `src/firebase.js` and replace the placeholder values:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
}
```

### 3. Enable Email/Password Authentication

1. In the Firebase Console, go to **Authentication** → **Sign-in method**
2. Click on **Email/Password**
3. Enable the toggle for **Email/Password**
4. Click **Save**

### 4. Run the Development Server

```bash
npm run dev
```

## How to Use

### Signing In

1. Launch the application
2. You will see the login page with a lightning bolt icon
3. Click **Sign in with email**
4. Enter your email address and click **Next**
5. If you're a new user, you'll be prompted to create an account:
   - Enter your name and create a password
   - Click **Save**
6. If you're a returning user, enter your password and click **Sign In**

### Using the Dashboard

Once signed in, you'll have access to:

- **Statistics Cards**: Overview of total outages, weeks tracked, and average outages per week
- **Bar Chart**: Visual representation of weekly power outages
- **Data Table**: Detailed breakdown of outages by week

### Signing Out

Click the **Sign Out** button in the top-right corner of the dashboard to log out.

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready for deployment.

## Deploying to Firebase Hosting

```bash
firebase deploy
```

## Tech Stack

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **Firebase** - Authentication and hosting
- **FirebaseUI** - Pre-built authentication UI
- **Recharts** - Charting library
- **React Router DOM** - Routing

## License

This project is private.
