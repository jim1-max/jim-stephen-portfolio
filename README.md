# Jim Stephen - Personal Website & Admin Dashboard

This is a complete, production-ready full-stack application leveraging HTML5, Tailwind CSS, Vanilla JS, and Firebase.

## Setup Instructions

### 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project**.
3. Name your project (e.g., `jim-stephen-portfolio`).
4. Disable Google Analytics (optional but recommended for simple setups) and click **Create project**.

### 2. Register Web App
1. In your project dashboard, click the **Web icon (`</>`)** to add an app.
2. Name the app (e.g., `portfolio-web`). You can choose to set up Firebase Hosting if you want, but you can also host on Vercel or Netlify.
3. Click **Register app**.
4. You will see a `firebaseConfig` block. Copy the keys and paste them into your local `firebase-config.js` file (replace the empty strings).

### 3. Setup Firebase Authentication
1. Go back to the dashboard, click **Authentication** in the left menu, then click **Get started**.
2. Click on the **Sign-in method** tab and select **Email/Password**.
3. Enable Email/Password and click **Save**.
4. Go to the **Users** tab and click **Add user**.
5. Enter your desired admin email (`admin@jimstephen.com`) and password (`Admin123!`), then click **Add user**.

### 4. Setup Firestore Database
1. Go to **Firestore Database** in the left menu.
2. Click **Create database**.
3. Start in **Production mode**. Choose a location nearest to you (e.g., `eur3` for europe/africa).
4. Click **Create** or **Enable**.
5. Go to the **Rules** tab in Firestore.
6. Replace the existing rules with the following to allow anyone to read projects, but only authenticated users to write/edit/delete:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /projects/{project} {
         allow read: if true;
         allow write: if request.auth != null;
       }
     }
   }
   ```
7. Click **Publish**.

### 5. Deploy on Netlify/Vercel (Free)
1. Initialize a Git repository in this folder and push your code to GitHub.
2. Go to Netlify or Vercel, connect your GitHub account, select the repository, and click **Deploy**.
3. Since it's a static site leveraging vanilla JS and CDNs, no build command is required.

## Customization
- Replace the placeholder images.
- The `styles.css` file contains the gold/green/black colors requested.

Have fun building!
