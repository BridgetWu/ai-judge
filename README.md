# 🧠 AI Judge

**AI Judge** is a web application that evaluates question–answer pairs using AI models.  
It allows users to upload JSON datasets, view parsed questions and answers, and save evaluations in a cloud database.
Built with **React**, **TypeScript**, and **Firebase**, the app demonstrates full CRUD functionality and integration with modern AI APIs.

---

## 🚀 Features

- **JSON Upload & Parsing** — Upload structured data containing questions and answers. (2-3 hours)
- **Dynamic Display** — Automatically renders parsed submissions in an interactive interface. (3-4 hours)
- **CRUD Operations** — Create, read, update, and delete entries using Firebase Firestore. (5-6 hours)
- **Persistent Storage** — Store and retrieve data in real time from the cloud. (2-3 hours)
- **AI Evaluation (Optional)** — Integrate with Gemini or OpenAI APIs to generate automated judgments. (4 hours)

---

## 🧩 Tech Stack

| Category           | Technology                        |
| ------------------ | --------------------------------- |
| Frontend           | React, TypeScript, Vite           |
| Backend / Database | Firebase Firestore                |
| AI Integration     | Google Generative AI (Gemini API) |

---

## 📂 Project Structure

```
src/
┣ AISection.tsx
┣ App.css
┣ App.tsx
┣ firebase-config.ts
┣ index.css
┣ Interfaces.ts
┣ main.tsx
┣ TodoTask.tsx
┣ types.ts
```

## Trade-offs

- **Filtering by judges, question, and verdict** — Unable to implement feature due to time constraints.
- **Backend storage for results** — Unable to implement feature due to time constraints.

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/ai-judge.git
cd ai-judge
```

### 2. Set up Firebase

```
# Go to Firebase Console
# Create a new project
# Add a Firestore Database
# Copy your Firebase config into src/firebase-config.ts

import { initializeApp } from "firebase/app";
import { getFirestore } from '@firebase/firestore'

const firebaseConfig = {
  apiKey: "your-key",
  authDomain: "your-domain",
  projectId: "your-id",
  storageBucket: "your-bucket",
  messagingSenderId: "your-sender",
  appId: "your-app-id"
  measurementId: "your-measurement-id"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
```

### 3. Run the app locally

```
# Using npm
npm run dev
```

## Contributing

Pull requests are welcome. For major changes, please open an issue first
to discuss what you would like to change.

## License

[MIT](https://choosealicense.com/licenses/mit/)
