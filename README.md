# 🤖 AI Mock Interview Platform

An AI-powered mock interview platform designed to help students and job seekers prepare for technical interviews. The platform generates personalized interview questions, evaluates responses using AI, and provides instant feedback to improve interview performance.

## 🚀 Features

- **AI-Generated Questions:** Generate personalized interview questions using AI.
- **AI-Powered Evaluation:** Evaluate interview answers and receive intelligent feedback.
- **Performance Dashboard:** Track interview history and performance.
- **User Authentication:** Secure registration and login using JWT authentication.
- **Interview History:** View previously completed interviews and their results.
- **Instant Feedback:** Identify strengths and areas for improvement.

## 🛠️ Tech Stack

**Frontend**
- React.js
- Tailwind CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT Authentication

**Database**
- MySQL

**AI Integration**
- Groq API
- LLM-based question generation and answer evaluation

 Architecture Overview

                    ┌──────────────────────────┐
                    │          USER            │
                    │    (Web Browser)         │
                    └────────────┬─────────────┘
                                 │
                                 ▼
                    ┌──────────────────────────┐
                    │       FRONTEND            │
                    │       React.js            │
                    │                          │
                    │  • Login / Registration  │
                    │  • User Dashboard        │
                    │  • Mock Interview        │
                    │  • AI Feedback           │
                    │  • Interview History     │
                    └────────────┬─────────────┘
                                 │
                                 │ HTTP Requests / JSON
                                 │ REST API
                                 ▼
                    ┌──────────────────────────┐
                    │        BACKEND           │
                    │    Node.js + Express.js  │
                    │                          │
                    │  • API Routes            │
                    │  • Controllers           │
                    │  • JWT Authentication    │
                    │  • Business Logic        │
                    │  • AI Integration        │
                    └──────────┬───────────────┘
                               │
                  ┌────────────┴────────────┐
                  │                         │
                  ▼                         ▼
       ┌─────────────────────┐   ┌─────────────────────┐
       │     GROQ API        │   │      MySQL          │
       │                     │   │                     │
       │  • Question         │   │  • User Data        │
       │    Generation       │   │  • Interview Data   │
       │  • Answer           │   │  • Interview        │
       │    Evaluation       │   │    Results          │
       │  • AI Feedback      │   │  • User History     │
       └─────────────────────┘   └─────────────────────┘

## 🏗️ Project Structure

```text
ai-mock-interview/
│
├── backend/
│   ├── src/
│   ├── routes/
│   ├── controllers/
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── ...
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/shubhamohol/ai-mock-interview.git
```

### 2. Navigate to the project

```bash
cd ai-mock-interview
```

### 3. Setup Backend

```bash
cd backend
npm install
```

Configure your backend `.env` file with the required database credentials, JWT secret, Groq API key, and port.

Start the backend:

```bash
npm run dev
```

### 4. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 🔐 Environment Variables

Configure the required environment variables in your backend and frontend environment files.

Never upload API keys, passwords, JWT secrets, or database credentials to GitHub.

## 🎯 Project Objective

The main objective of this project is to make interview preparation more accessible through artificial intelligence. It helps candidates practice interview questions, understand their mistakes, and improve their confidence through AI-driven feedback.

## 👨‍💻 Developer

**Shubham Ohol**

Electronics and Telecommunication Engineering Student | Aspiring Software Developer

- GitHub: [@shubhamohol](https://github.com/shubhamohol)

---

⭐ If you find this project useful, consider giving it a star!
