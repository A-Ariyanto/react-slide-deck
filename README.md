# React Slide Deck

A high-performance, interactive presentation framework built with React. This project allows you to create, manage, and present slide decks with a seamless web experience.

## 🚀 Features

- **Interactive Slides:** Full React component support within your presentation.
- **Responsive Design:** Optimized for various screen sizes and presentation displays.
- **Persistent Storage:** Integrated with Vercel KV for cloud-based data persistence.
- **Monorepo Architecture:** Frontend and Backend housed in a single repository for easy management.

## 🛠️ Tech Stack

- **Frontend:** React, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** Vercel KV (Redis)
- **Deployment:** Vercel

## 📁 Project Structure

```text
/
├── frontend/     # React application
├── backend/      # Node.js API server
└── vercel.json   # Deployment configuration
```

## 💻 Getting Started

### 1\. Clone the repository

```bash
git clone git@github.com:A-Ariyanto/react-slide-deck.git
cd react-slide-deck
```

### 2\. Install Dependencies

You must install dependencies for both sections:

```bash
# Install backend
cd backend && npm install

# Install frontend
cd ../frontend && npm install
```

### 3\. Environment Setup

Create a `.env` file in the `backend/` directory and add your Vercel KV credentials:

```text
KV_REST_API_URL=your_url_here
KV_REST_API_TOKEN=your_token_here
```

## 🚢 Deployment

This project is designed to be deployed on **Vercel**.

1.  **Backend:** Import the repository to Vercel and set the Root Directory to `backend/`.
2.  **Frontend:** Import the repository again as a new project and set the Root Directory to `frontend/`.
3.  **Database:** Create a **Vercel KV** instance and link it to your backend project settings.

## 📄 License

This project is for educational purposes as part of the Presto assessment.

