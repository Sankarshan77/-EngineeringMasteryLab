import type { LessonTopic } from "../types/curriculum";

export const FRONTEND_TOPICS: LessonTopic[] = [
  {
    id: "html-css-dom",
    title: "HTML5, CSS3, Tailwind & Browser DOM",
    category: "Frontend",
    weekNumber: 1,
    estimatedMinutes: 25,
    prerequisites: [],
    leadsTo: ["react-fundamentals"],
    whatIsIt:
      "HTML defines the semantic structure of a web page, CSS controls its visual layout and styling, and the DOM (Document Object Model) is the live tree of objects the browser builds in memory.",
    whyCreated:
      "Browsers needed a standard way to separate content (HTML), presentation (CSS), and programmatic interactivity (DOM + JS).",
    whereUsed: ["Every web application, landing page, and React UI"],
    howItWorksInternally:
      "1. Browser parses HTML bytes into the **DOM tree**.\n2. Browser parses CSS into the **CSSOM tree**.\n3. DOM + CSSOM merge into the **Render Tree**.\n4. **Layout** computes exact pixel coordinates -> **Paint** draws pixels onto layers -> **Composite** displays them on screen.",
    nativeExamples: [
      {
        title: "Semantic HTML + Flexbox Layout + DOM Event Listener",
        language: "html",
        code: `<section class="flex items-center justify-between p-4 border rounded-lg">
  <h2 id="title">Redis Cache Status</h2>
  <button id="toggle-btn">Toggle</button>
</section>

<script>
  const btn = document.getElementById("toggle-btn");
  btn.addEventListener("click", () => {
    document.getElementById("title").textContent = "Status: Connected";
  });
</script>`,
        expectedOutput: `// Clicking 'Toggle' mutates the live DOM node text without reloading the page`,
        lineByLineExplanation:
          "`document.getElementById` queries the in-memory DOM tree. Updating `.textContent` triggers a lightweight browser repaint.",
      },
    ],
    practicalScenarioTitle: "Why Excessive DOM Mutations Slow Down Pages",
    practicalScenarioDescription:
      "Reading layout properties (`offsetHeight`) right after writing styles in a loop forces the browser to recalculate Layout repeatedly (Layout Thrashing).",
    practicalScenarioCode: `// Batch DOM writes together instead of alternating read/write in loops.`,
    comparisons: [
      {
        technology: "Flexbox vs CSS Grid",
        whenToUse: "Flexbox for 1D rows/columns; Grid for 2D page layouts",
        keyDifference: "Flexbox aligns items along one axis; Grid controls rows and columns simultaneously.",
      },
    ],
    advantages: ["Universal browser support, accessible semantic tags, fast utility styling with Tailwind CSS."],
    limitations: ["Manually syncing complex state across dozens of DOM nodes becomes error-prone without a framework like React."],
    commonMisconceptions: ["The DOM is NOT the raw HTML file — it is the live in-memory object tree that JavaScript can modify."],
    interviewQuestions: [
      {
        id: "iq-fe-1",
        category: "JavaScript",
        difficulty: "Beginner",
        question: "What is the DOM, and what happens during the browser's Critical Rendering Path?",
        timeLimitSeconds: 75,
        expectedKeywords: ["DOM", "CSSOM", "Render Tree", "Layout", "Paint"],
        expectedAnswer:
          "The DOM is the browser's live tree representation of HTML elements. During rendering, the browser builds the DOM and CSSOM, combines them into a Render Tree, calculates element positions (Layout), and draws pixels (Paint).",
        followUpQuestion: "What is Event Bubbling in the DOM?",
      },
    ],
    explainItPrompt: "Explain how a browser turns HTML and CSS text into pixels on your screen.",
    explainItRequiredConcepts: ["DOM", "CSSOM", "Render Tree", "Layout", "Paint"],
    explainItReference:
      "The browser parses HTML into a DOM tree and CSS into a CSSOM tree, combines them into a Render Tree, calculates element sizes and positions during Layout, and finally Paints the pixels onto the screen.",
    recallTest: [
      {
        question: "Which CSS layout system is designed specifically for two-dimensional (rows AND columns) layouts?",
        options: ["Flexbox", "CSS Grid", "float", "inline-block"],
        correctIndex: 1,
        explanation: "CSS Grid handles 2D layouts, whereas Flexbox is 1D.",
      },
    ],
  },
  {
    id: "react-fundamentals",
    title: "React Components, Hooks & Virtual DOM",
    category: "Frontend",
    weekNumber: 1,
    estimatedMinutes: 35,
    prerequisites: ["html-css-dom", "javascript-async-event-loop"],
    leadsTo: ["rest-apis-lifecycle"],
    whatIsIt:
      "React is a declarative UI library where you build reusable components as functions of state: `UI = f(state)`.",
    whyCreated:
      "Directly mutating the DOM in large apps leads to spaghetti code where UI gets out of sync with data. React lets you describe *what* the UI should look like for a given state, and React updates the DOM efficiently.",
    whereUsed: ["Single-Page Applications (SPAs), dashboards, interactive developer tools"],
    howItWorksInternally:
      "When state changes via `setState`, React re-runs the component function to build a lightweight **Virtual DOM** tree, diffs it against the previous Virtual DOM (**Reconciliation**), and commits only the minimal changed DOM operations to the real browser DOM.",
    nativeExamples: [
      {
        title: "Component with Props, useState & useEffect",
        language: "tsx",
        code: `import { useEffect, useState } from "react";

interface TopicCardProps {
  title: string;
}

export function TopicCard({ title }: TopicCardProps) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    document.title = completed ? \`Done: \${title}\` : title;
  }, [completed, title]);

  return (
    <button onClick={() => setCompleted(!completed)}>
      {title} — {completed ? "Completed" : "In Progress"}
    </button>
  );
}`,
        expectedOutput: `// Renders button; clicking toggles state and triggers targeted DOM text update`,
        lineByLineExplanation:
          "`useState` preserves state across re-renders. `useEffect` runs side effects after React commits the DOM, only re-running when `[completed, title]` change.",
      },
    ],
    practicalScenarioTitle: "Why Mutating State Directly (`items.push(...)`) Fails in React",
    practicalScenarioDescription:
      "React compares object references with `Object.is`. Mutating an array in place keeps the same reference, so React skips re-rendering. Always create a new array/object (`[...items, newItem]`).",
    practicalScenarioCode: `setItems((prevItems) => [...prevItems, "New Topic"]);`,
    comparisons: [
      {
        technology: "Props vs State",
        whenToUse: "Props for parent-to-child config; State for component-owned data",
        keyDifference: "Props are read-only inputs passed from parent; State is mutable data managed inside the component.",
      },
    ],
    advantages: ["Composable components, predictable one-way data flow, huge ecosystem."],
    limitations: ["Not a full framework (routing/SSR require React Router or Next.js)."],
    commonMisconceptions: ["`useEffect` without a dependency array runs after EVERY render, which can cause infinite API fetch loops."],
    interviewQuestions: [
      {
        id: "iq-react-1",
        category: "React",
        difficulty: "Beginner",
        question: "Why does React require a unique `key` prop when rendering lists, and why shouldn't we use array index for dynamic lists?",
        timeLimitSeconds: 75,
        expectedKeywords: ["reconciliation", "virtual DOM", "identity", "reorder", "state"],
        expectedAnswer:
          "React uses `key` during Virtual DOM reconciliation to identify which list items were added, removed, or reordered. Using the array index breaks item identity when items are inserted or reordered, causing React to reuse the wrong DOM nodes and mix up component state.",
        followUpQuestion: "What is the difference between controlled and uncontrolled components?",
      },
    ],
    explainItPrompt: "Explain how React updates the screen when you call a `setState` setter function.",
    explainItRequiredConcepts: ["re-render", "virtual DOM", "diffing", "reconciliation", "real DOM"],
    explainItReference:
      "Calling `setState` tells React the state changed. React re-runs the component to create a new Virtual DOM, diffs it against the previous one (reconciliation), and updates only the changed parts of the real browser DOM.",
    recallTest: [
      {
        question: "Why must you pass `[userId]` to `useEffect(() => { fetchUser(userId) }, [userId])`?",
        options: [
          "To make it run only when `userId` changes instead of every render",
          "To make the API call synchronous",
          "To prevent TypeScript errors",
          "To cache the response in Redis",
        ],
        correctIndex: 0,
        explanation: "The dependency array tells React to re-run the effect only when those values change.",
      },
    ],
  },
];
