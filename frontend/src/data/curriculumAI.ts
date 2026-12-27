import type { LessonTopic } from "../types/curriculum";

export const AI_AGENT_TOPICS: LessonTopic[] = [
  {
    id: "llm-rag-embeddings",
    title: "LLM Fundamentals, Embeddings & RAG Pipelines",
    category: "AI & Agents",
    weekNumber: 3,
    estimatedMinutes: 30,
    prerequisites: ["python-fundamentals", "relational-nosql-vector-dbs"],
    leadsTo: ["react-agents"],
    whatIsIt:
      "LLMs predict the next token given a context window; RAG (Retrieval-Augmented Generation) injects relevant private documents from a Vector Database (like ChromaDB) into that prompt so the LLM answers with grounded facts.",
    whyCreated:
      "LLMs have a training cutoff and don't know your private codebase or company docs. Fine-tuning is expensive and static; RAG gives up-to-date, cited answers.",
    whereUsed: ["Internal knowledge assistants, code search, customer support bots"],
    howItWorksInternally:
      "1. **Indexing**: Split docs into chunks -> convert each chunk into a float vector (**Embedding**) -> store in ChromaDB.\n2. **Querying**: Embed the user's question -> find top-k nearest vectors via cosine similarity -> paste retrieved chunks into the LLM prompt -> generate grounded answer.",
    nativeExamples: [
      {
        title: "RAG Retrieval + Grounded Prompt Construction in Python",
        language: "python",
        code: `def answer_with_rag(question: str, vector_db, llm) -> str:
    # 1. Retrieve top 3 semantically similar chunks from ChromaDB
    docs = vector_db.query(query_texts=[question], n_results=3)
    context = "\\n---\\n".join(docs["documents"][0])

    # 2. Ground the LLM prompt with retrieved context
    prompt = f"""Answer ONLY using the context below. If missing, say 'I don't know'.
Context:
{context}

Question: {question}"""
    return llm.generate(prompt)`,
        expectedOutput: `// Returns factual answer grounded in your own documents`,
        lineByLineExplanation:
          "RAG separates *reasoning* (the LLM) from *knowledge storage* (the Vector DB), reducing hallucinations.",
      },
    ],
    practicalScenarioTitle: "Why Chunk Size Matters in RAG",
    practicalScenarioDescription:
      "Chunks that are too small lose surrounding context; chunks that are too large dilute the embedding vector and waste context-window tokens.",
    practicalScenarioCode: `chunk_size = 500  # characters/tokens with ~50 overlap`,
    comparisons: [
      {
        technology: "RAG vs Fine-Tuning",
        whenToUse: "RAG for dynamic factual knowledge; Fine-tuning for style/format",
        keyDifference: "RAG updates instantly when docs change; Fine-tuning bakes patterns into model weights.",
      },
    ],
    advantages: ["Up-to-date facts, citations, lower hallucination rate, no retraining needed."],
    limitations: ["If retrieval misses the right chunk, the LLM still fails (Garbage In, Garbage Out)."],
    commonMisconceptions: ["Vector databases do NOT 'understand' text — they compare geometric distance between embedding vectors."],
    interviewQuestions: [
      {
        id: "iq-ai-1",
        category: "General SWE",
        difficulty: "Basic Intermediate",
        question: "What is RAG and why is it preferred over fine-tuning for querying private documentation?",
        timeLimitSeconds: 75,
        expectedKeywords: ["embeddings", "vector database", "context window", "hallucination", "up-to-date"],
        expectedAnswer:
          "RAG retrieves relevant document chunks from a vector database using embedding similarity and injects them into the LLM prompt. It is preferred for private docs because data can be updated instantly without expensive retraining, and answers can be grounded in citations.",
        followUpQuestion: "What is a context window limit?",
      },
    ],
    explainItPrompt: "Explain how RAG works step by step from storing documents to answering a user question.",
    explainItRequiredConcepts: ["chunks", "embeddings", "vector database", "similarity", "prompt"],
    explainItReference:
      "Documents are split into chunks, converted into numeric embeddings, and stored in a vector database. When a user asks a question, we embed the question, retrieve the most similar chunks, and pass them in the LLM prompt as context.",
    recallTest: [
      {
        question: "Why do we store document chunks as Embeddings in ChromaDB?",
        options: [
          "To compress them into ZIP files",
          "To find semantically similar text using vector distance",
          "To encrypt them with AES",
          "To run SQL JOINs on them",
        ],
        correctIndex: 1,
        explanation: "Embeddings map meaning into vector space so similar concepts sit close together.",
      },
    ],
  },
  {
    id: "react-agents",
    title: "ReAct AI Agents, Tool Calling & Persistent Memory",
    category: "AI & Agents",
    weekNumber: 3,
    estimatedMinutes: 30,
    prerequisites: ["llm-rag-embeddings"],
    leadsTo: ["system-design-foundations"],
    visualizationId: "react-agent",
    whatIsIt:
      "An AI Agent wraps an LLM in a control loop where it can reason, call external tools (APIs, databases, code), observe the results, and decide its next step.",
    whyCreated:
      "A standalone LLM can only output text — it cannot check live database rows, run tests, or call APIs. Tool calling + ReAct turns an LLM into an interactive problem solver.",
    whereUsed: ["Coding assistants, automated debugging agents, workflow orchestrators"],
    howItWorksInternally:
      "**ReAct (Reason + Act)** loop:\n1. **Thought**: LLM reasons about what it needs next.\n2. **Action**: LLM outputs a structured JSON **Tool Call** (e.g. `query_sql(sql=...)`).\n3. **Observation**: Your Python runtime executes the tool safely and appends the output to the conversation context.\n4. Repeat until **Final Answer** (with a `max_steps` guard to prevent infinite loops).",
    nativeExamples: [
      {
        title: "ReAct Agent Loop in Python",
        language: "python",
        code: `def run_react_agent(goal: str, tools: dict, max_steps: int = 5) -> str:
    messages = [{"role": "user", "content": goal}]
    for step in range(max_steps):
        response = call_llm_with_tools(messages, tool_schemas=list(tools.keys()))
        if response.is_final_answer:
            return response.text

        # Execute the requested tool in our controlled runtime
        tool_fn = tools[response.tool_name]
        observation = tool_fn(**response.tool_args)
        messages.append({"role": "tool", "content": str(observation)})

    return "Stopped: reached max_steps safety limit."`,
        expectedOutput: `Thought: Need Redis key count -> Action: redis_cli("KEYS *") -> Observation: 3 keys -> Final Answer`,
        lineByLineExplanation:
          "The LLM never executes code directly — it requests a tool name + JSON args, and our backend runtime validates and executes it.",
      },
    ],
    practicalScenarioTitle: "Managing Context & Persistent Memory",
    practicalScenarioDescription:
      "Conversations grow fast and hit token limits. Summarize older turns into persistent memory (SQLite/ChromaDB) and keep only recent turns + key facts in the active context window.",
    practicalScenarioCode: `// Always enforce max_steps and validate tool arguments with Pydantic!`,
    comparisons: [
      {
        technology: "Single LLM Call vs ReAct Agent",
        whenToUse: "Single call for summarization; Agent for multi-step tool tasks",
        keyDifference: "A single call has no feedback loop; a ReAct agent inspects real tool outputs and adapts.",
      },
    ],
    advantages: ["Can interact with live databases, APIs, and verify its own outputs."],
    limitations: ["Higher latency/cost per loop; requires strict sandboxing and `max_steps` limits."],
    commonMisconceptions: ["The LLM does NOT run tools itself — your application code parses the tool-call JSON and executes the function."],
    interviewQuestions: [
      {
        id: "iq-agent-1",
        category: "General SWE",
        difficulty: "Basic Intermediate",
        question: "Explain the ReAct (Reason + Act) pattern in AI agents and why `max_steps` is important.",
        timeLimitSeconds: 75,
        expectedKeywords: ["Thought", "Action", "Observation", "tool", "loop", "max_steps"],
        expectedAnswer:
          "ReAct alternates between Thought (reasoning about the goal), Action (emitting a structured tool call), and Observation (receiving the tool's real output) until the task is solved. `max_steps` is essential to prevent infinite loops if a tool keeps failing.",
        followUpQuestion: "How do you prevent an agent from running dangerous commands?",
      },
    ],
    explainItPrompt: "Explain how an AI agent uses Tool Calling and the ReAct loop to solve a multi-step task.",
    explainItRequiredConcepts: ["Thought", "Action", "Observation", "tool", "context"],
    explainItReference:
      "In a ReAct loop, the LLM thinks about what info it needs, outputs a structured tool call (Action), the host app runs the tool and feeds the result back (Observation), and the loop repeats until the LLM has enough context to give a final answer.",
    recallTest: [
      {
        question: "In an AI agent using tool calling, who actually executes the database or API tool?",
        options: [
          "The LLM neural network directly",
          "The host application runtime after validating the LLM's tool-call request",
          "The browser CSS engine",
          "The GPU driver",
        ],
        correctIndex: 1,
        explanation: "The LLM only outputs structured tool-call JSON; your backend code executes it safely.",
      },
    ],
  },
];
