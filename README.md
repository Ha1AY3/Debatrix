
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

    USER["USER"]

    subgraph CLIENT["CLIENT TIER"]
        direction TB
        APP["React + Vite Application"]
        subgraph UI_MODULES["Frontend Modules"]
            direction LR
            AUTH_UI["Authentication"]
            ARENA["Debate Arena"]
            HISTORY["Match History & Replay"]
        end
        APP --> UI_MODULES
    end

    subgraph TRANSPORT["COMMUNICATION TIER"]
        direction LR
        REST["REST API<br/>Axios / HTTP"]
        REALTIME["Real-Time Channel<br/>Socket.IO"]
    end

    subgraph SERVER["APPLICATION TIER — Node.js / Express / TypeScript"]
        direction TB

        subgraph REST_SERVICES["REST API SERVICES"]
            direction LR
            AUTH_API["Auth Controller<br/>Register · Login · Verify"]
            MATCH_API["Match Controller<br/>Create · Fetch · Delete"]
            AFTER_API["Aftermath Controller<br/>Start · Persist"]
        end

        subgraph SOCKET_SERVICES["REAL-TIME SERVICES"]
            direction TB
            SOCKET_SERVER["Socket.IO Server"]
            SOCKET_AUTH["Socket Authentication<br/>JWT Cookie Verification"]
            DEBATE_HANDLER["Debate Socket Handler<br/>Match Ownership · Event Routing"]
            SOCKET_SERVER --> SOCKET_AUTH --> DEBATE_HANDLER
        end
    end

    subgraph ORCHESTRATION["AI ORCHESTRATION TIER — LangGraph"]
        direction TB

        subgraph DEBATE_FLOW["DEBATE GRAPH"]
            direction LR
            OPEN["Opening Arguments"]
            COUNTER["Counterarguments"]
            FINAL["Final Arguments"]
            OPEN --> COUNTER --> FINAL
            FINAL --> JUDGE["Judge Node"]
        end

        subgraph AFTERMATH_FLOW["AFTERMATH GRAPH"]
            direction LR
            GENERATE["Generate Response"]
            ALTERNATE["Alternate Speakers"]
            FINISH["Completion Check"]
            GENERATE --> ALTERNATE --> FINISH
            FINISH -. "Continue" .-> GENERATE
        end
    end

    subgraph AI_PROVIDERS["EXTERNAL AI PROVIDERS"]
        direction LR
        CLAUDE["Anthropic<br/>Claude"]
        OPENAI["OpenAI<br/>ChatGPT"]
        DEEPSEEK["DeepSeek<br/>Judge"]
    end

    subgraph PERSISTENCE["DATA TIER"]
        DB[("MongoDB Atlas")]
        USER_DATA["User Accounts"]
        MATCH_DATA["Match Records"]
        DEBATE_DATA["Rounds & Verdicts"]
        AFTER_DATA["Aftermath Messages"]

        DB --- USER_DATA
        DB --- MATCH_DATA
        DB --- DEBATE_DATA
        DB --- AFTER_DATA
    end

    USER --> APP

    APP --> REST
    APP <--> REALTIME

    REST --> AUTH_API
    REST --> MATCH_API
    REST --> AFTER_API

    REALTIME --> SOCKET_SERVER

    AUTH_API <--> DB
    MATCH_API <--> DB
    DEBATE_HANDLER <--> DB
    AFTER_API <--> DB

    DEBATE_HANDLER --> DEBATE_FLOW
    AFTER_API --> AFTERMATH_FLOW

    OPEN --> CLAUDE
    OPEN --> OPENAI
    COUNTER --> CLAUDE
    COUNTER --> OPENAI
    FINAL --> CLAUDE
    FINAL --> OPENAI

    JUDGE --> DEEPSEEK

    GENERATE --> CLAUDE
    GENERATE --> OPENAI

    JUDGE --> DB
    FINISH --> DB

    classDef client fill:#153B46,stroke:#35D6C5,color:#FFFFFF
    classDef transport fill:#183B59,stroke:#60A5FA,color:#FFFFFF
    classDef application fill:#203846,stroke:#7DD3FC,color:#FFFFFF
    classDef orchestration fill:#34264B,stroke:#B99AFF,color:#FFFFFF
    classDef provider fill:#49361E,stroke:#F5C66B,color:#FFFFFF
    classDef persistence fill:#173D32,stroke:#4ADE80,color:#FFFFFF

    class APP,AUTH_UI,ARENA,HISTORY client
    class REST,REALTIME transport
    class AUTH_API,MATCH_API,AFTER_API,SOCKET_SERVER,SOCKET_AUTH,DEBATE_HANDLER application
    class OPEN,COUNTER,FINAL,JUDGE,GENERATE,ALTERNATE,FINISH orchestration
    class CLAUDE,OPENAI,DEEPSEEK provider
    class DB,USER_DATA,MATCH_DATA,DEBATE_DATA,AFTER_DATA persistence

    style CLIENT fill:#102A33,stroke:#35D6C5,color:#FFFFFF
    style UI_MODULES fill:#153B46,stroke:#35D6C5,color:#FFFFFF
    style TRANSPORT fill:#112B42,stroke:#60A5FA,color:#FFFFFF
    style SERVER fill:#142C39,stroke:#7DD3FC,color:#FFFFFF
    style REST_SERVICES fill:#1C3542,stroke:#7DD3FC,color:#FFFFFF
    style SOCKET_SERVICES fill:#1C3542,stroke:#7DD3FC,color:#FFFFFF
    style ORCHESTRATION fill:#241B35,stroke:#B99AFF,color:#FFFFFF
    style DEBATE_FLOW fill:#302342,stroke:#B99AFF,color:#FFFFFF
    style AFTERMATH_FLOW fill:#302342,stroke:#B99AFF,color:#FFFFFF
    style AI_PROVIDERS fill:#302719,stroke:#F5C66B,color:#FFFFFF
    style PERSISTENCE fill:#142E29,stroke:#4ADE80,color:#FFFFFF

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
