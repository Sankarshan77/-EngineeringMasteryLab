import type { LessonTopic } from "../types/curriculum";

export const BACKEND_TOPICS: LessonTopic[] = [
  {
    id: "rest-apis-lifecycle",
    title: "REST APIs, Request-Response Lifecycle & Middleware",
    category: "Backend",
    weekNumber: 2,
    estimatedMinutes: 30,
    prerequisites: ["python-fundamentals"],
    leadsTo: ["fastapi-backend", "auth-jwt-sessions"],
    visualizationId: "http-lifecycle",
    whatIsIt:
      "REST (Representational State Transfer) is an architectural style for designing networked APIs over HTTP using resource URLs, standard HTTP methods, and stateless requests.",
    whyCreated:
      "Clients (web, mobile, CLI) needed a simple, uniform, language-agnostic way to communicate with backend servers over HTTP without tightly coupling to server internals.",
    whereUsed: ["Almost every web and mobile backend (FastAPI, Spring Boot, Express)"],
    howItWorksInternally:
      "An HTTP request arrives at the web server -> passes through **Middleware** (CORS, logging, rate limiting, auth) -> **Router** matches URL + HTTP method -> **Validation** (Pydantic/DTO) -> **Service/Business Logic** -> **Database** -> **Response** with JSON body and HTTP status code (`200`, `201`, `400`, `401`, `404`, `500`).",
    nativeExamples: [
      {
        title: "RESTful HTTP Request & Response Anatomy",
        language: "http",
        code: `POST /api/v1/topics HTTP/1.1
Host: api.masterylab.dev
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "topic_id": "redis-caching",
  "status": "completed"
}

--- Response ---
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": 42,
  "topic_id": "redis-caching",
  "status": "completed"
}`,
        expectedOutput: `Status: 201 Created`,
        lineByLineExplanation:
          "`POST` creates a resource and returns `201 Created`. The `Authorization` header carries credentials on every request because REST is stateless.",
      },
    ],
    practicalScenarioTitle: "Idempotency in Payment APIs",
    practicalScenarioDescription:
      "GET, PUT, and DELETE are idempotent (repeating them has the same effect). POST is NOT idempotent — sending a payment POST twice charges twice unless you use an `Idempotency-Key` header.",
    practicalScenarioCode: `// PUT /users/101/email -> safe to retry
// POST /payments -> use Idempotency-Key header`,
    comparisons: [
      {
        technology: "PUT vs PATCH",
        whenToUse: "PUT to replace full resource; PATCH for partial update",
        keyDifference: "`PUT` replaces the entire resource; `PATCH` modifies only the specified fields.",
      },
      {
        technology: "401 Unauthorized vs 403 Forbidden",
        whenToUse: "401 when not logged in; 403 when logged in but lacking permission",
        keyDifference: "401 = Who are you? (Authentication). 403 = I know who you are, but you can't access this (Authorization).",
      },
    ],
    advantages: ["Stateless, cacheable, easy to test with curl/Postman/browsers."],
    limitations: ["Can over-fetch or under-fetch data compared to GraphQL; not ideal for real-time bi-directional streams (use WebSockets)."],
    commonMisconceptions: ["REST is NOT a protocol — HTTP is the protocol; REST is an architectural style."],
    interviewQuestions: [
      {
        id: "iq-rest-1",
        category: "Backend",
        difficulty: "Beginner",
        question: "What does it mean that REST is 'stateless', and what is the difference between 401 and 403?",
        timeLimitSeconds: 75,
        expectedKeywords: ["stateless", "session", "token", "401", "authentication", "403", "authorization"],
        expectedAnswer:
          "Stateless means the server does not store client session state between requests — every HTTP request must include all info needed to authenticate and process it (like a JWT). 401 Unauthorized means authentication is missing or invalid, while 403 Forbidden means the user is authenticated but lacks permission.",
        followUpQuestion: "What makes an HTTP method idempotent?",
      },
    ],
    explainItPrompt: "Walk through what happens from the moment a client sends a POST request to a REST API until it gets a 201 response.",
    explainItRequiredConcepts: ["middleware", "routing", "validation", "service", "database", "status code"],
    explainItReference:
      "The HTTP request hits middleware (CORS, auth), matches a route handler, validates the JSON body, runs business logic in a service, reads or writes the database, and returns JSON with an HTTP status code like 201.",
    recallTest: [
      {
        question: "Which HTTP status code should an API return when a logged-in regular user tries to delete an admin-only resource?",
        options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
        correctIndex: 2,
        explanation: "The user is authenticated, so it's not 401; they lack authorization/permission, so return 403 Forbidden.",
      },
    ],
  },
  {
    id: "fastapi-backend",
    title: "FastAPI, Pydantic, Middleware & Async Python",
    category: "Backend",
    weekNumber: 2,
    estimatedMinutes: 30,
    prerequisites: ["python-fundamentals", "rest-apis-lifecycle"],
    leadsTo: ["sqlalchemy-orm"],
    whatIsIt:
      "FastAPI is a modern, high-performance Python web framework built on Starlette (ASGI) and Pydantic for automatic request validation and OpenAPI docs.",
    whyCreated:
      "Older frameworks like Flask lacked built-in type validation and native `async/await` support. FastAPI uses Python type hints to validate JSON, serialize responses, and run async I/O cleanly.",
    whereUsed: ["Microservices, AI/LLM backends, rapid production APIs"],
    howItWorksInternally:
      "Uvicorn (an ASGI server) receives TCP/HTTP connections and runs an `asyncio` event loop. FastAPI inspects your function's type annotations, runs Pydantic validation on incoming JSON, injects dependencies via `Depends()`, and awaits `async def` handlers without blocking the event loop.",
    nativeExamples: [
      {
        title: "FastAPI Route with Pydantic Validation & Dependency Injection",
        language: "python",
        code: `from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()

class CreateNoteRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=100)
    confidence: int = Field(..., ge=1, le=5)

def get_current_user():
    return {"username": "sankarshan"}

@app.post("/api/notes", status_code=201)
def create_note(payload: CreateNoteRequest, user: dict = Depends(get_current_user)):
    if payload.title.lower() == "forbidden":
        raise HTTPException(status_code=400, detail="Invalid title")
    return {"owner": user["username"], "title": payload.title}`,
        expectedOutput: `// Invalid JSON automatically returns 422 Unprocessable Entity with field-level errors`,
        lineByLineExplanation:
          "`Depends(get_current_user)` runs before the route handler. Pydantic validates `min_length` and `ge`/`le` bounds before your function executes.",
      },
    ],
    practicalScenarioTitle: "Why Blocking Calls Inside `async def` Hurt FastAPI",
    practicalScenarioDescription:
      "If you call synchronous `time.sleep(5)` inside `async def`, it freezes the entire ASGI event loop for all users. Use `await asyncio.sleep(5)` or a regular `def` route (which FastAPI runs in a threadpool).",
    practicalScenarioCode: `@app.get("/sync-db")
def sync_route(): # FastAPI runs 'def' routes in a worker threadpool automatically
    return {"ok": True}`,
    comparisons: [
      {
        technology: "FastAPI vs Flask",
        whenToUse: "FastAPI for typed async APIs; Flask for simple/legacy WSGI apps",
        keyDifference:
          "FastAPI uses ASGI (async) + built-in Pydantic validation + auto Swagger docs; Flask uses WSGI (sync by default) and needs extensions.",
      },
    ],
    advantages: ["Automatic validation, auto-generated `/docs` OpenAPI UI, great performance."],
    limitations: ["Not a batteries-included monolith like Django (no built-in admin panel)."],
    commonMisconceptions: ["Using `async def` with a synchronous DB driver still blocks the event loop!"],
    interviewQuestions: [
      {
        id: "iq-fastapi-1",
        category: "Backend",
        difficulty: "Basic Intermediate",
        question: "What is the difference between `def` and `async def` route handlers in FastAPI?",
        timeLimitSeconds: 75,
        expectedKeywords: ["event loop", "ASGI", "threadpool", "blocking", "async"],
        expectedAnswer:
          "In FastAPI, `async def` routes run directly on the single asyncio event loop, so they must only use non-blocking `await` calls. Regular `def` routes are automatically dispatched by FastAPI to an external threadpool so synchronous blocking libraries (like standard SQLite or requests) don't freeze the event loop.",
        followUpQuestion: "How does Pydantic improve API security and reliability?",
      },
    ],
    explainItPrompt: "Explain what Pydantic and `Depends()` do in a FastAPI application.",
    explainItRequiredConcepts: ["validation", "schema", "dependency injection", "422", "reusable"],
    explainItReference:
      "Pydantic defines request/response schemas using Python type hints and automatically rejects invalid input with a 422 error. `Depends()` lets FastAPI inject shared logic like database sessions or auth checks cleanly into routes.",
    recallTest: [
      {
        question: "What HTTP status code does FastAPI return when Pydantic validation fails on a request body?",
        options: ["401", "404", "422 Unprocessable Entity", "500"],
        correctIndex: 2,
        explanation: "FastAPI returns 422 with detailed field-level validation errors.",
      },
    ],
  },
  {
    id: "spring-boot-fundamentals",
    title: "Spring Boot, IoC Container & Dependency Injection",
    category: "Backend",
    weekNumber: 2,
    estimatedMinutes: 30,
    prerequisites: ["java-oop-jvm", "rest-apis-lifecycle"],
    leadsTo: ["system-design-foundations"],
    whatIsIt:
      "Spring Boot is an opinionated Java framework for building production-ready REST APIs and microservices with minimal configuration.",
    whyCreated:
      "Traditional Spring XML configuration was painful and slow to set up. Spring Boot added auto-configuration and an embedded Tomcat server so you can run a Java API with a single `main()` method.",
    whereUsed: ["Enterprise Java backends, banking, e-commerce microservices"],
    howItWorksInternally:
      "At startup, Spring's **IoC (Inversion of Control) Container** scans for annotations (`@RestController`, `@Service`, `@Repository`), instantiates singleton beans, and wires them together via **Dependency Injection** (constructor injection). Embedded Tomcat routes HTTP requests through DispatcherServlet -> Controller -> Service -> JPA Repository.",
    nativeExamples: [
      {
        title: "Spring Boot REST Controller + Constructor Injection",
        language: "java",
        code: `@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    // Spring IoC automatically injects OrderService here
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDto> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.findOrder(id));
    }
}`,
        expectedOutput: `// GET /api/orders/10 -> 200 OK JSON`,
        lineByLineExplanation:
          "`@RestController` combines `@Controller` + `@ResponseBody` so return values serialize to JSON. Constructor injection makes dependencies explicit and easy to unit-test.",
      },
    ],
    practicalScenarioTitle: "Layered Architecture in Spring Boot",
    practicalScenarioDescription:
      "Keep HTTP handling in `@RestController`, business rules in `@Service`, and database queries in `@Repository`. Never put SQL queries directly inside a Controller.",
    practicalScenarioCode: `// HTTP -> @RestController -> @Service -> @Repository -> PostgreSQL`,
    comparisons: [
      {
        technology: "Spring Boot vs FastAPI",
        whenToUse: "Spring Boot for large Java teams; FastAPI for Python/AI services",
        keyDifference: "Spring Boot offers deep enterprise tooling (Spring Security, JPA); FastAPI is lighter and faster to iterate in Python.",
      },
    ],
    advantages: ["Auto-configuration, embedded server, rock-solid ecosystem."],
    limitations: ["Slower startup time and higher RAM usage than Python/Node/Go."],
    commonMisconceptions: ["Spring Beans are Singletons by default — never store mutable user-specific state in a `@Service` field!"],
    interviewQuestions: [
      {
        id: "iq-sb-1",
        category: "Backend",
        difficulty: "Beginner",
        question: "What is Dependency Injection (DI) and Inversion of Control (IoC) in Spring Boot?",
        timeLimitSeconds: 75,
        expectedKeywords: ["IoC", "container", "bean", "constructor", "decoupling", "testing"],
        expectedAnswer:
          "Inversion of Control means the Spring framework creates and manages object lifecycles (Beans) instead of your code calling `new` everywhere. Dependency Injection is how Spring provides those dependencies (ideally via constructor parameters) to your classes, making code loosely coupled and easy to mock in unit tests.",
        followUpQuestion: "Why is constructor injection preferred over `@Autowired` field injection?",
      },
    ],
    explainItPrompt: "Explain what Spring Boot's IoC container does when your application starts.",
    explainItRequiredConcepts: ["beans", "dependency injection", "singleton", "controller", "service"],
    explainItReference:
      "Spring scans classes annotated with @Service, @Repository, and @RestController, creates their instances (beans) inside the IoC container, and injects them into each other's constructors automatically.",
    recallTest: [
      {
        question: "What is the default scope of a Spring `@Service` bean?",
        options: ["Prototype (new per request)", "Singleton (one shared instance)", "Session", "Thread-local"],
        correctIndex: 1,
        explanation: "Spring beans default to Singleton scope per IoC container.",
      },
    ],
  },
];
