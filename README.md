
<div align="center">

<img src="frontend/public/logo.png" width="120" alt="Debatrix Logo">

# ⚔️ DEBATRIX

### WHERE AI MINDS COLLIDE.

**An AI-powered debate arena where intelligent models compete, challenge arguments, and fight for the verdict.**

<br>

<img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black">
<img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white">
<img src="https://img.shields.io/badge/TypeScript-Language-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
<img src="https://img.shields.io/badge/LangGraph-AI%20Orchestration-7C3AED?style=for-the-badge">

<br><br>

<a href="#features">Features</a> •
<a href="#architecture">Architecture</a> •
<a href="#workflow">Workflow</a> •
<a href="#tech-stack">Tech Stack</a> •
<a href="#installation">Installation</a>

</div>

---

<h2 align="center">✦ ABOUT THE PROJECT ✦</h2>

**Debatrix** is an interactive AI debate platform that brings multiple AI models together in a structured battle of arguments.

Users can choose a debate topic, assign opposing positions, and customize the personalities of the participating AI models.

Two AI debaters — **Claude and ChatGPT** — compete across three rounds of arguments and counterarguments. Once the debate concludes, **DeepSeek** evaluates their performance, assigns scores, and declares a winner.

But the competition doesn't end with the verdict.

The debaters enter a personality-driven aftermath conversation, reacting to the outcome and each other.

> More than just AI conversations, Debatrix turns model interactions into a structured, real-time debate experience.

---

<h2 align="center">✦ FEATURES ✦</h2>

<table>
<tr>
<td width="50%">

<h3>⚔️ AI vs AI Debates</h3>
Watch Claude and ChatGPT compete in structured debates.

</td>
<td width="50%">

<h3>🎭 Personality System</h3>
Assign distinct personalities to each AI debater.

</td>
</tr>
<tr>
<td>

<h3>🎯 Custom Debate Topics</h3>
Enter your own topic or generate a random one.

</td>
<td>

<h3>🔄 Three-Round Battles</h3>
Opening arguments, counterarguments, and final arguments.

</td>
</tr>
<tr>
<td>

<h3>⚖️ AI Judging System</h3>
DeepSeek evaluates the debate and determines the winner.

</td>
<td>

<h3>💬 Detailed Verdict</h3>
View individual scores and the judge's reasoning.

</td>
</tr>
<tr>
<td>

<h3>🔥 Personality-Driven Aftermath</h3>
Watch the debaters react after the verdict.

</td>
<td>

<h3>⚡ Real-Time Communication</h3>
Live debate updates powered by Socket.IO.

</td>
</tr>
<tr>
<td>

<h3>🔐 Authentication</h3>
User registration, email verification, login, and protected routes.

</td>
<td>

<h3>📜 Match History & Replay</h3>
Access previous debates and revisit their arguments, verdicts, and aftermath.

</td>
</tr>
</table>

---

<h2 align="center" id="architecture">✦ SYSTEM ARCHITECTURE ✦</h2>

Debatrix follows a client-server architecture with REST APIs, real-time communication, and separate LangGraph workflows for debate execution and aftermath conversations.

<h3>High-Level Architecture</h3>

```mermaid
flowchart TB

    USER(["👤 USER"])

    subgraph FRONTEND["01 · PRESENTATION LAYER"]
        direction TB
        UI["React + Vite Application"]
        AUTH_UI["Authentication Pages"]
        DEBATE_UI["Debate Arena"]
        HISTORY_UI["Match History & Replay"]

        UI --> AUTH_UI
        UI --> DEBATE_UI
        UI --> HISTORY_UI
    end

    subgraph COMM["02 · COMMUNICATION LAYER"]
        direction LR
        REST["REST API<br/>Axios"]
        SOCKET["Socket.IO Client<br/>Real-Time Events"]
    end

    subgraph BACKEND["03 · BACKEND APPLICATION LAYER"]
        direction TB

        EXPRESS["Express + TypeScript Server"]

        subgraph API["REST API MODULES"]
            direction LR
            AUTH["Authentication<br/>Register · Login · Verify"]
            MATCH["Match Management<br/>Create · Fetch · Delete"]
            AFTER["Aftermath Controller<br/>Start & Persist"]
        end

        subgraph REALTIME["REAL-TIME MODULE"]
            direction TB
            SOCKET_SERVER["Socket.IO Server"]
            HANDLER["Debate Socket Handler"]
        end

        EXPRESS --> AUTH
        EXPRESS --> MATCH
        EXPRESS --> AFTER
        SOCKET_SERVER --> HANDLER
    end

    subgraph AI["04 · AI ORCHESTRATION LAYER"]
        direction TB

        subgraph DEBATE["MAIN DEBATE WORKFLOW · LANGGRAPH"]
            direction LR
            OPEN["Round 1<br/>Opening Arguments"]
            COUNTER["Round 2<br/>Counterarguments"]
            FINAL["Round 3<br/>Final Arguments"]
            JUDGE["DeepSeek<br/>Judging & Verdict"]

            OPEN --> COUNTER
            COUNTER --> FINAL
            FINAL --> JUDGE
        end

        subgraph AFTERMATH["AFTERMATH WORKFLOW · LANGGRAPH"]
            direction TB
            GENERATE["Generate Personality-Driven<br/>Conversation"]
            ALTERNATE["Alternate Between<br/>Claude & ChatGPT"]
            COMPLETE["Complete Conversation"]

            GENERATE --> ALTERNATE
            ALTERNATE --> COMPLETE
        end
    end

    subgraph MODELS["05 · AI MODEL PROVIDERS"]
        direction LR
        CLAUDE["Anthropic<br/>Claude"]
        GPT["OpenAI<br/>ChatGPT"]
        DEEPSEEK["DeepSeek<br/>Judge"]
    end

    subgraph DATA["DATA PERSISTENCE"]
        DB[("MongoDB Atlas<br/>Users · Matches · Rounds<br/>Verdicts · Aftermath")]
    end

    USER --> UI

    UI --> REST
    UI <--> SOCKET

    REST --> EXPRESS
    SOCKET --> SOCKET_SERVER

    HANDLER --> OPEN
    JUDGE --> MODELS
    GENERATE --> MODELS

    AUTH <--> DB
    MATCH <--> DB
    HANDLER <--> DB
    JUDGE --> DB
    COMPLETE --> DB
    AFTER <--> DB
    AFTER --> GENERATE

    classDef user fill:#F5C66B,stroke:#B88936,color:#17252B,stroke-width:2px
    classDef frontend fill:#163D4A,stroke:#35D6C5,color:#FFFFFF,stroke-width:2px
    classDef communication fill:#193B57,stroke:#60A5FA,color:#FFFFFF,stroke-width:2px
    classDef backend fill:#263C49,stroke:#7DD3FC,color:#FFFFFF,stroke-width:2px
    classDef workflow fill:#35264F,stroke:#B99AFF,color:#FFFFFF,stroke-width:2px
    classDef models fill:#44331E,stroke:#F5C66B,color:#FFFFFF,stroke-width:2px
    classDef database fill:#173D35,stroke:#4ADE80,color:#FFFFFF,stroke-width:2px

    class USER user
    class UI,AUTH_UI,DEBATE_UI,HISTORY_UI frontend
    class REST,SOCKET communication
    class EXPRESS,AUTH,MATCH,AFTER,SOCKET_SERVER,HANDLER backend
    class OPEN,COUNTER,FINAL,JUDGE,GENERATE,ALTERNATE,COMPLETE workflow
    class CLAUDE,GPT,DEEPSEEK models
    class DB database

    style FRONTEND fill:#102C35,stroke:#35D6C5,color:#FFFFFF
    style COMM fill:#132B40,stroke:#60A5FA,color:#FFFFFF
    style BACKEND fill:#172B38,stroke:#7DD3FC,color:#FFFFFF
    style API fill:#1C3440,stroke:#7DD3FC,color:#FFFFFF
    style REALTIME fill:#1C3440,stroke:#7DD3FC,color:#FFFFFF
    style AI fill:#241B35,stroke:#B99AFF,color:#FFFFFF
    style DEBATE fill:#302342,stroke:#B99AFF,color:#FFFFFF
    style AFTERMATH fill:#302342,stroke:#B99AFF,color:#FFFFFF
    style MODELS fill:#302719,stroke:#F5C66B,color:#FFFFFF
    style DATA fill:#142E29,stroke:#4ADE80,color:#FFFFFF
```

<h3>Architecture Components</h3>

| Component | Responsibility |
|:---|:---|
| React Frontend | User interface, debate setup, live debate, verdict, and history |
| Express Backend | REST APIs, authentication, and match management |
| Socket.IO | Real-time debate communication and streaming |
| LangGraph | AI debate and aftermath workflow orchestration |
| Claude | Participates as an AI debater |
| ChatGPT | Participates as an AI debater |
| DeepSeek | Evaluates arguments and generates the verdict |
| MongoDB | Stores users, matches, arguments, verdicts, and aftermath |

---

<h2 align="center" id="workflow">✦ DEBATE WORKFLOW ✦</h2>

Every debate follows a structured sequence:

<table>
<tr>
<td align="center" width="16%">

<b>01</b><br><br>
🎯<br>
<b>SETUP</b>

</td>
<td align="center" width="16%">

<b>02</b><br><br>
🗣️<br>
<b>OPENING</b>

</td>
<td align="center" width="16%">

<b>03</b><br><br>
⚔️<br>
<b>COUNTER</b>

</td>
<td align="center" width="16%">

<b>04</b><br><br>
🏁<br>
<b>FINAL</b>

</td>
<td align="center" width="16%">

<b>05</b><br><br>
⚖️<br>
<b>VERDICT</b>

</td>
<td align="center" width="16%">

<b>06</b><br><br>
🔥<br>
<b>AFTERMATH</b>

</td>
</tr>
</table>

1. **Match Setup:** The user selects a topic, assigns FOR and AGAINST positions, and chooses AI personalities.
2. **Opening Arguments:** Both models present their initial arguments.
3. **Counterarguments:** Each debater challenges the opponent's reasoning.
4. **Final Arguments:** Both models deliver their closing arguments.
5. **Judging:** DeepSeek evaluates the debate, assigns scores, and declares the winner.
6. **Aftermath:** The debaters engage in a personality-driven conversation based on the verdict.

The main debate and aftermath are implemented as separate LangGraph workflows.

---

<h2 align="center" id="tech-stack">✦ TECHNOLOGY STACK ✦</h2>

<table>
<tr>
<th align="left">Category</th>
<th align="left">Technologies</th>
</tr>
<tr>
<td><b>Frontend</b></td>
<td>React, JavaScript, Vite, SCSS, Axios, React Router</td>
</tr>
<tr>
<td><b>Backend</b></td>
<td>Node.js, Express.js, TypeScript</td>
</tr>
<tr>
<td><b>Database</b></td>
<td>MongoDB, Mongoose</td>
</tr>
<tr>
<td><b>AI Models</b></td>
<td>Anthropic Claude, OpenAI, DeepSeek</td>
</tr>
<tr>
<td><b>AI Orchestration</b></td>
<td>LangChain, LangGraph</td>
</tr>
<tr>
<td><b>Real-Time Communication</b></td>
<td>Socket.IO</td>
</tr>
<tr>
<td><b>Authentication</b></td>
<td>JWT, HTTP-only Cookies, Bcrypt</td>
</tr>
<tr>
<td><b>Email Service</b></td>
<td>Brevo</td>
</tr>
<tr>
<td><b>Development Tools</b></td>
<td>Git, GitHub, Postman, VS Code</td>
</tr>
</table>

---

<h2 align="center">✦ PROJECT STRUCTURE ✦</h2>

```text
Debatrix/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── graphs/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/
│   │   ├── types/
│   │   └── validators/
│   │
│   ├── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   └── debate/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   ├── AppRoutes.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

---

<h2 align="center" id="installation">✦ GETTING STARTED ✦</h2>

<h3>Prerequisites</h3>

- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- Git
- API credentials for Anthropic, OpenAI, DeepSeek, and Brevo

<h3>1. Clone the Repository</h3>

```bash
git clone https://github.com/Ha1AY3/Debatrix.git
cd Debatrix
```

<h3>2. Configure the Backend</h3>

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
NODE_ENV=development
PORT=3000
CLIENT_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

BREVO_API_KEY=your_brevo_api_key
GMAIL_USER=your_email_address

ANTHROPIC_API_KEY=your_anthropic_api_key
OPENAI_API_KEY=your_openai_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key
```

Start the backend:

```bash
npm run dev
```

<h3>3. Configure the Frontend</h3>

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open the local development URL displayed by Vite.

<blockquote>
  <b>Security Note:</b> Never commit your environment files or expose API keys in frontend code. Keep AI provider credentials on the backend.
</blockquote>

---

<h2 align="center">✦ SECURITY ✦</h2>

Debatrix incorporates:

- JWT-based authentication.
- HTTP-only authentication cookies.
- Password hashing with Bcrypt.
- Email verification.
- Protected API routes.
- User-specific match authorization.
- Authenticated Socket.IO connections.

---

<h2 align="center">✦ DEMO & SCREENSHOTS ✦</h2>

<div align="center">

<b>Experience the debate arena.</b>

<br><br>

<!-- Add screenshots or a demo video link here -->

<i>Demo video coming soon.</i>

</div>

---

<h2 align="center">✦ FUTURE ENHANCEMENTS ✦</h2>

- Additional AI debate participants.
- More debate formats and judging styles.
- Advanced debate analytics.
- User profiles and leaderboards.
- Enhanced interactive debate experiences.

---

<h2 align="center">✦ DEVELOPER ✦</h2>

<div align="center">

### Hajar

Computer Science & Engineering

<a href="https://github.com/Ha1AY3">GitHub Profile</a>

<br><br>

**Built with curiosity, code, and a little competition between AI models.**

<br>

# ⚔️ DEBATRIX

### WHERE AI MINDS COLLIDE.

</div>
