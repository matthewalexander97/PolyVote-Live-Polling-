# PolyVote - Real-Time Polling Application

## 📖 Project Overview
PolyVote is a full-stack, real-time polling and discussion platform. It allows users to create topics, engage in community discussions, and cast upvotes or downvotes on active polls. The application addresses the need for a simple, real-time consensus-building tool by featuring server-authoritative vote counts and an automatic 10-second polling loop to ensure the feed always reflects the active community sentiment.

![PolyVote Demo](demo.gif)

    Live Application URL: https://polllive.netlify.app/

---

## 🏗 Architecture Overview
This project is built using a modern decoupled architecture:
* **Frontend:** React + Vite for lightning-fast bundling, utilizing `react-router-dom` for client-side routing and Tailwind CSS for responsive styling.
* **Backend & Database:** Supabase (PostgreSQL) acts as the Backend-as-a-Service (BaaS). It handles user authentication, data persistence, and strict security via Row Level Security (RLS) policies.
* **Deployment (CI/CD):** Netlify handles continuous integration, automatically building and deploying the `main` branch upon every GitHub push.

---

## 🗄 Design Documentation & Data Model

The database is built on PostgreSQL (via Supabase) and relies on strict relational integrity. 
* **Public Read / Authenticated Write:** Anyone can view the feed and read topics. However, inserting new topics, casting votes, or managing a profile requires an active authentication session.
* **Row Level Security (RLS):** Policies are enforced at the database level to ensure users can only cast one vote per topic and cannot modify data belonging to other users.

### Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    PROFILES ||--o{ TOPICS : creates
    PROFILES ||--o{ VOTES : casts
    PROFILES ||--o{ COMMENTS : writes
    TOPICS ||--o{ VOTES : receives
    TOPICS ||--o{ COMMENTS : contains

    PROFILES {
        uuid id PK "References auth.users"
        text username "Unique"
        timestamp created_at
    }
    TOPICS {
        uuid id PK
        text title
        text description
        uuid creator_id FK
        timestamp created_at
    }
    VOTES {
        uuid id PK
        uuid topic_id FK
        uuid user_id FK
        varchar vote_type "enum: 'upvote', 'downvote'"
        timestamp created_at
    }
    COMMENTS {
        uuid id PK
        uuid topic_id FK
        uuid user_id FK
        text content
        timestamp created_at
    }

    🎮 Usage Guide

    Viewing the Feed: Navigate to the home page to see a list of all active topics and their real-time net scores. No account is required to view.

    Registration/Login: Click "Log In / Sign Up" in the navigation bar. You must create an account to interact with the community.

    Voting: Once logged in, click the "Upvote" or "Downvote" buttons on any topic. Clicking the same button twice will remove your vote. Changing your vote will overwrite your previous selection.

    Creating a Topic: Click the "+ New Topic" button in the navigation bar. Fill out the title and description to instantly publish a new poll to the feed.

🚀 Deployment Notes

This application is deployed via Netlify with CI/CD enabled.

    Build Command: npm run build

    Publish Directory: dist

    Routing: A public/_redirects file is configured (/* /index.html 200) to ensure React Router handles client-side navigation properly on the production server without throwing 404 errors.