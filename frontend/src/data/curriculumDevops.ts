import type { LessonTopic } from "../types/curriculum";

export const DEVOPS_TOPICS: LessonTopic[] = [
  {
    id: "git-github-workflows",
    title: "Git Internals, Branching & GitHub Workflows",
    category: "DevOps & Cloud",
    weekNumber: 3,
    estimatedMinutes: 25,
    prerequisites: [],
    leadsTo: ["docker-containers"],
    whatIsIt:
      "Git is a distributed version control system that tracks snapshots (commits) of your codebase using a content-addressable DAG (Directed Acyclic Graph).",
    whyCreated:
      "Teams needed to collaborate on the same files without overwriting each other's work, and be able to revert any broken change cleanly.",
    whereUsed: ["Every software team, GitHub Pull Requests, CI/CD triggers"],
    howItWorksInternally:
      "Working Directory -> `git add` (Staging Area / Index) -> `git commit` (creates a Commit object with a SHA-1/SHA-256 hash pointing to a Tree snapshot and parent commit). A **Branch** is just a 41-byte file holding a pointer to a commit hash!",
    nativeExamples: [
      {
        title: "Feature Branch, Rebase vs Merge & Stash",
        language: "bash",
        code: `git checkout -b feat/redis-rate-limit
git add backend/app/services/rate_limiter.py
git commit -m "feat: add Redis sliding window rate limiter"
git fetch origin
git rebase origin/main
git push -u origin feat/redis-rate-limit`,
        expectedOutput: `Switched to a new branch 'feat/redis-rate-limit'
[feat/redis-rate-limit 8a3f12c] feat: add Redis sliding window rate limiter`,
        lineByLineExplanation:
          "Creating a branch is instant because Git only creates a pointer. `git rebase` replays your feature commits cleanly on top of the latest `main`.",
      },
    ],
    practicalScenarioTitle: "Resolving Merge Conflicts Safely",
    practicalScenarioDescription:
      "When two developers edit the same lines, Git pauses and marks `<<<<<<< HEAD` vs `=======`. You choose the right code, `git add`, and `git commit`.",
    practicalScenarioCode: `git status   # see conflicted files
git add .    # mark resolved
git commit   # complete merge`,
    comparisons: [
      {
        technology: "git merge vs git rebase",
        whenToUse: "merge for shared public branches; rebase for clean local feature history",
        keyDifference: "`merge` creates a merge commit preserving exact history; `rebase` rewrites commit hashes into a linear line.",
      },
    ],
    advantages: ["Full offline history, instant branching, safe rollbacks."],
    limitations: ["Large binary files bloat `.git` history (use Git LFS)."],
    commonMisconceptions: ["Never `git push --force` on `main` — rewriting shared history breaks teammates' repos."],
    interviewQuestions: [
      {
        id: "iq-git-1",
        category: "Docker and DevOps",
        difficulty: "Beginner",
        question: "What is the difference between `git merge` and `git rebase`?",
        timeLimitSeconds: 60,
        expectedKeywords: ["merge commit", "linear history", "rewrites", "branch"],
        expectedAnswer:
          "`git merge` combines two branches by creating a new merge commit, preserving the exact branching history. `git rebase` moves your feature commits on top of the target branch, creating a clean linear history by generating new commit hashes.",
        followUpQuestion: "What is `git cherry-pick` used for?",
      },
    ],
    explainItPrompt: "Explain what happens internally when you run `git add` and `git commit`.",
    explainItRequiredConcepts: ["staging", "snapshot", "commit", "hash", "branch pointer"],
    explainItReference:
      "`git add` places file changes into the staging area. `git commit` saves a snapshot object with a unique hash pointing to its parent commit, and moves the current branch pointer forward.",
    recallTest: [
      {
        question: "What is a Git branch internally?",
        options: [
          "A full copy of the entire repository folder",
          "A lightweight pointer to a specific commit hash",
          "A remote server",
          "A zip archive",
        ],
        correctIndex: 1,
        explanation: "A Git branch is simply a movable pointer to a commit.",
      },
    ],
  },
  {
    id: "linux-cli-networking",
    title: "Linux CLI, Processes, Permissions & Network Debugging",
    category: "DevOps & Cloud",
    weekNumber: 3,
    estimatedMinutes: 30,
    prerequisites: [],
    leadsTo: ["docker-containers", "nginx-reverse-proxy"],
    whatIsIt:
      "Linux is the operating system powering 95%+ of cloud servers, containers, and production backends.",
    whyCreated:
      "Built as an open-source Unix-like OS where everything is a file, processes are isolated, and tools compose via pipes (`|`).",
    whereUsed: ["EC2 servers, Docker containers, GitHub Actions runners, Kubernetes nodes"],
    howItWorksInternally:
      "The Linux **Kernel** manages CPU scheduling, virtual memory, and hardware. User-space programs run in a shell (`bash`) and talk to the kernel via **System Calls** (`open`, `read`, `fork`, `exec`). File permissions (`rwx`) protect user/group/other access.",
    nativeExamples: [
      {
        title: "Essential Production Debugging Commands",
        language: "bash",
        code: `# Find which process is using port 8000
ss -tulnp | grep 8000

# Inspect running Python processes & memory
ps aux | grep uvicorn

# Search logs for errors in real time
tail -f /var/log/app.log | grep -i "error"

# Make a script executable only by owner
chmod 700 deploy.sh`,
        expectedOutput: `tcp LISTEN 0 128 0.0.0.0:8000 0.0.0.0:* users:(("uvicorn",pid=1421,fd=5))`,
        lineByLineExplanation:
          "`ss -tulnp` lists listening TCP/UDP sockets and their PIDs. Pipes (`|`) send stdout of one command into stdin of `grep`.",
      },
    ],
    practicalScenarioTitle: "Debugging 'Address Already in Use' on Port 8000",
    practicalScenarioDescription:
      "When your backend fails to start with `EADDRINUSE`, use `ss -tulnp | grep 8000` (or `netstat`) to find the PID and stop the stale process.",
    practicalScenarioCode: `kill -15 <PID>  # Graceful SIGTERM first (avoid kill -9 unless stuck)`,
    comparisons: [
      {
        technology: "SIGTERM (-15) vs SIGKILL (-9)",
        whenToUse: "SIGTERM first to let app close DB connections; SIGKILL only if frozen",
        keyDifference: "SIGTERM can be caught for graceful shutdown; SIGKILL terminates immediately at kernel level.",
      },
    ],
    advantages: ["Lightweight, scriptable, transparent process & network inspection."],
    limitations: ["Requires familiarity with CLI tools and permissions."],
    commonMisconceptions: ["`chmod 777` is a dangerous anti-pattern in production — always grant least-privilege permissions like `755` or `600`."],
    interviewQuestions: [
      {
        id: "iq-linux-1",
        category: "Docker and DevOps",
        difficulty: "Beginner",
        question: "How do you check which process is listening on port 8080 and gracefully stop it in Linux?",
        timeLimitSeconds: 60,
        expectedKeywords: ["ss", "lsof", "PID", "kill", "SIGTERM"],
        expectedAnswer:
          "Run `ss -tulnp | grep 8080` or `lsof -i :8080` to find the Process ID (PID), then send `kill -15 <PID>` (SIGTERM) so the process can close database connections and exit gracefully.",
        followUpQuestion: "What does `chmod 644 file.txt` mean?",
      },
    ],
    explainItPrompt: "Explain what Linux file permissions (`rwx` for user/group/other) and pipes (`|`) do.",
    explainItRequiredConcepts: ["read", "write", "execute", "owner", "stdout", "stdin"],
    explainItReference:
      "Linux permissions control read, write, and execute access for owner, group, and others. Pipes (`|`) connect the standard output of one command directly into the standard input of the next command.",
    recallTest: [
      {
        question: "Which signal asks a Linux process to shut down gracefully so it can clean up open connections?",
        options: ["SIGKILL (-9)", "SIGTERM (-15)", "SIGSTOP", "SIGHUP"],
        correctIndex: 1,
        explanation: "SIGTERM (-15) allows the application to run cleanup handlers before exiting.",
      },
    ],
  },
  {
    id: "docker-containers",
    title: "Docker Images, Containers, Volumes & Compose",
    category: "DevOps & Cloud",
    weekNumber: 3,
    estimatedMinutes: 35,
    prerequisites: ["linux-cli-networking"],
    leadsTo: ["nginx-reverse-proxy", "aws-cloud-terraform"],
    visualizationId: "docker-lifecycle",
    whatIsIt:
      "Docker packages an application and all its dependencies (runtime, libraries, config) into a portable, isolated Container.",
    whyCreated:
      "Eliminates 'It works on my machine!' bugs caused by different Python/Node/OS versions between your laptop and production servers.",
    whereUsed: ["Local multi-service dev (`docker-compose.yml`), CI/CD pipelines, AWS ECS/ECR"],
    howItWorksInternally:
      "Docker is NOT a full Virtual Machine. Containers share the **host Linux kernel**, isolated by **Linux Namespaces** (separate PIDs, network, filesystem) and **cgroups** (CPU/RAM limits). A **Dockerfile** builds a read-only **Image** in cached layers; running it adds a thin writable container layer.",
    nativeExamples: [
      {
        title: "Production Dockerfile + Docker CLI",
        language: "dockerfile",
        code: `FROM python:3.12-slim
WORKDIR /app

# Copy requirements first so Docker caches pip install layer!
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
        expectedOutput: `$ docker build -t mastery-api:v1 .
$ docker run -d -p 8000:8000 --name api mastery-api:v1`,
        lineByLineExplanation:
          "Copying `requirements.txt` before `COPY . .` means changing Python source code won't re-run `pip install` thanks to layer caching.",
      },
    ],
    practicalScenarioTitle: "Persisting Database Data with Docker Volumes",
    practicalScenarioDescription:
      "A container's writable layer disappears when the container is deleted (`docker rm`). Mount a named Volume (`pgdata:/var/lib/postgresql/data`) so database records survive container restarts.",
    practicalScenarioCode: `docker run -d -v pgdata:/var/lib/postgresql/data postgres:16`,
    comparisons: [
      {
        technology: "Docker Container vs Virtual Machine (VM)",
        whenToUse: "Containers for microservices; VMs for full OS isolation",
        keyDifference:
          "VMs virtualize hardware + boot a full guest OS (GBs, slow boot). Containers share the host kernel (MBs, ms boot).",
      },
    ],
    advantages: ["Consistent environments, fast startup, easy scaling with ECS/Kubernetes."],
    limitations: ["Container filesystem is ephemeral unless Volumes are mounted."],
    commonMisconceptions: ["An Image is a read-only blueprint (like a Class); a Container is a running instance (like an Object)."],
    interviewQuestions: [
      {
        id: "iq-docker-1",
        category: "Docker and DevOps",
        difficulty: "Beginner",
        question: "What is the difference between a Docker Image and a Docker Container, and why do we use Volumes?",
        timeLimitSeconds: 75,
        expectedKeywords: ["image", "container", "read-only", "layers", "volume", "persistent"],
        expectedAnswer:
          "A Docker Image is an immutable, layered blueprint containing the app and dependencies. A Container is a running instance of that image with a temporary writable layer. Because that writable layer is lost when the container is removed, we attach Volumes to persist data like databases.",
        followUpQuestion: "Why should `COPY requirements.txt` come before `COPY . .` in a Dockerfile?",
      },
    ],
    explainItPrompt: "Explain how a Docker container differs from a Virtual Machine and what a Dockerfile layer is.",
    explainItRequiredConcepts: ["host kernel", "namespaces", "image", "container", "layers", "volume"],
    explainItReference:
      "Unlike a VM that boots a whole guest OS, a Docker container shares the host Linux kernel using namespaces and cgroups for isolation. A Dockerfile builds cached read-only image layers, and a container runs an instance of that image with an optional Volume for persistent data.",
    recallTest: [
      {
        question: "What happens to files written inside a container (without a Volume) when you run `docker rm`?",
        options: [
          "They are saved in the Docker Image",
          "They are permanently deleted with the container",
          "They move to Docker Hub",
          "They stay in `/tmp` on the host",
        ],
        correctIndex: 1,
        explanation: "A container's writable layer is ephemeral; use Volumes for persistent data.",
      },
    ],
  },
  {
    id: "nginx-reverse-proxy",
    title: "Nginx Reverse Proxy & Load Balancing",
    category: "DevOps & Cloud",
    weekNumber: 3,
    estimatedMinutes: 25,
    prerequisites: ["linux-cli-networking", "rest-apis-lifecycle"],
    leadsTo: ["system-design-foundations"],
    visualizationId: "load-balancer",
    whatIsIt:
      "Nginx is a high-performance event-driven web server commonly used as a Reverse Proxy, Load Balancer, and SSL/TLS terminator in front of backend APIs.",
    whyCreated:
      "Application servers (like Uvicorn or Flask) shouldn't directly handle raw internet traffic, SSL termination, static file caching, or distributing load across multiple backend instances.",
    whereUsed: ["Edge entry point in front of FastAPI/Spring Boot/Node apps, Docker Compose stacks"],
    howItWorksInternally:
      "Unlike thread-per-connection servers, Nginx uses an asynchronous **event-driven worker architecture** that handles tens of thousands of concurrent connections with minimal RAM. It accepts client HTTPS connections, terminates TLS, and forwards clean HTTP requests (`proxy_pass`) to an `upstream` pool of backend servers.",
    nativeExamples: [
      {
        title: "nginx.conf Reverse Proxy + Round-Robin Load Balancing",
        language: "nginx",
        code: `upstream backend_pool {
    server api-1:8000;
    server api-2:8000;
}

server {
    listen 80;
    server_name api.masterylab.dev;

    location /api/ {
        proxy_pass http://backend_pool;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}`,
        expectedOutput: `// Alternates /api/ requests between api-1:8000 and api-2:8000`,
        lineByLineExplanation:
          "`upstream` defines a group of backend servers. `proxy_set_header X-Real-IP` passes the user's real IP so backend rate limiters don't see Nginx's IP.",
      },
    ],
    practicalScenarioTitle: "Zero-Downtime Backend Restarts",
    practicalScenarioDescription:
      "With 2 instances behind Nginx `upstream`, you can restart `api-1` while Nginx routes traffic to `api-2`, avoiding downtime.",
    practicalScenarioCode: `nginx -t && nginx -s reload  # Test config syntax before reloading`,
    comparisons: [
      {
        technology: "Forward Proxy vs Reverse Proxy",
        whenToUse: "Forward hides clients (VPN); Reverse protects servers (Nginx)",
        keyDifference: "A Forward Proxy sits in front of clients; a Reverse Proxy sits in front of backend servers.",
      },
    ],
    advantages: ["Handles huge concurrency, TLS termination, gzip compression, and rate limiting."],
    limitations: ["Complex dynamic routing requires reloading config or using an API Gateway."],
    commonMisconceptions: ["If you forget `proxy_set_header X-Real-IP`, your backend sees every user as coming from `127.0.0.1`!"],
    interviewQuestions: [
      {
        id: "iq-nginx-1",
        category: "Docker and DevOps",
        difficulty: "Beginner",
        question: "What is a Reverse Proxy, and why do we put Nginx in front of FastAPI or Spring Boot?",
        timeLimitSeconds: 75,
        expectedKeywords: ["reverse proxy", "TLS", "load balancing", "static files", "security"],
        expectedAnswer:
          "A reverse proxy sits in front of backend servers and forwards client requests to them. We use Nginx for TLS/HTTPS termination, load balancing across multiple backend instances, serving static assets fast, and shielding internal ports from direct internet exposure.",
        followUpQuestion: "What happens if `api-1` crashes in an Nginx `upstream` block?",
      },
    ],
    explainItPrompt: "Explain what Nginx does when a browser sends a request to your `nginx.conf` reverse proxy.",
    explainItRequiredConcepts: ["reverse proxy", "upstream", "proxy_pass", "load balancing", "TLS"],
    explainItReference:
      "Nginx receives the client's HTTPS request, terminates TLS, picks a healthy server from the `upstream` pool (e.g. round-robin), forwards the request with `proxy_pass`, and returns the backend's response.",
    recallTest: [
      {
        question: "Which Nginx directive defines a pool of backend servers for load balancing?",
        options: ["server_name", "upstream", "proxy_header", "location"],
        correctIndex: 1,
        explanation: "`upstream` groups multiple backend servers so `proxy_pass` can load-balance across them.",
      },
    ],
  },
  {
    id: "aws-terraform-cicd",
    title: "AWS Cloud (EC2, S3, VPC, IAM, ECS), Terraform & CI/CD",
    category: "DevOps & Cloud",
    weekNumber: 3,
    estimatedMinutes: 35,
    prerequisites: ["docker-containers"],
    leadsTo: ["system-design-foundations"],
    whatIsIt:
      "AWS provides on-demand cloud infrastructure (compute, storage, networking), Terraform defines that infrastructure as repeatable HCL code (IaC), and GitHub Actions automates testing and deployment (CI/CD).",
    whyCreated:
      "Clicking around cloud dashboards manually causes configuration drift and human errors. IaC + CI/CD makes deployments repeatable, audited, and fast.",
    whereUsed: ["Production cloud deployments, automated PR test checks, container hosting"],
    howItWorksInternally:
      "1. **IAM** controls who can access which AWS resources (Least Privilege).\n2. **VPC** isolates your private network subnets.\n3. **ECR** stores Docker images; **ECS / App Runner / EC2** runs them; **S3** stores object files.\n4. **Terraform** compares `.tf` HCL files against `terraform.tfstate` to compute a plan and apply only diffs.\n5. **GitHub Actions** runs YAML jobs on every push/PR.",
    nativeExamples: [
      {
        title: "Terraform HCL (S3 Bucket) + GitHub Actions CI Workflow",
        language: "hcl",
        code: `# main.tf (Terraform HCL)
resource "aws_s3_bucket" "app_uploads" {
  bucket = "mastery-lab-uploads-prod"
}

# .github/workflows/ci.yml
# on: [push, pull_request]
# jobs:
#   test:
#     runs-on: ubuntu-latest
#     steps:
#       - uses: actions/checkout@v4
#       - run: pytest backend/tests`,
        expectedOutput: `$ terraform plan -> + 1 to add, 0 to change, 0 to destroy
$ aws s3 ls s3://mastery-lab-uploads-prod`,
        lineByLineExplanation:
          "Terraform is declarative: you describe the desired state (`aws_s3_bucket`), and `terraform apply` creates or updates only what changed.",
      },
    ],
    practicalScenarioTitle: "Why IAM Roles Beat Hardcoded AWS Access Keys",
    practicalScenarioDescription:
      "Never put `AWS_SECRET_ACCESS_KEY` inside an EC2 instance or GitHub repo. Attach an IAM Role to EC2/ECS so AWS issues short-lived temporary credentials automatically.",
    practicalScenarioCode: `aws sts get-caller-identity  # Verify which IAM role/user you are running as`,
    comparisons: [
      {
        technology: "EC2 vs ECS vs App Runner",
        whenToUse: "EC2 for full OS control; ECS for container orchestration; App Runner for zero-ops containers",
        keyDifference:
          "EC2 gives raw VMs you patch yourself; ECS orchestrates Docker containers; App Runner auto-scales containers from a repo/image with minimal setup.",
      },
    ],
    advantages: ["Reproducible infrastructure, automated quality gates in CI, pay-as-you-go scaling."],
    limitations: ["Misconfigured cloud resources or public S3 buckets can cause security leaks or surprise bills."],
    commonMisconceptions: ["S3 is NOT a block filesystem like a hard drive — it is an HTTP object store for files/blobs."],
    interviewQuestions: [
      {
        id: "iq-aws-1",
        category: "AWS",
        difficulty: "Beginner",
        question: "Explain the difference between EC2, S3, VPC, and IAM in AWS.",
        timeLimitSeconds: 90,
        expectedKeywords: ["EC2", "virtual server", "S3", "object storage", "VPC", "network", "IAM", "permissions"],
        expectedAnswer:
          "EC2 provides virtual compute servers. S3 is scalable object storage for files, images, and backups. VPC is your isolated virtual private network with subnets and security groups. IAM manages identities, roles, and least-privilege permissions across AWS services.",
        followUpQuestion: "What is the purpose of `terraform.tfstate`?",
      },
    ],
    explainItPrompt: "Explain what Infrastructure as Code (Terraform) and CI/CD (GitHub Actions) solve together.",
    explainItRequiredConcepts: ["repeatable", "declarative", "state", "automated tests", "deployment"],
    explainItReference:
      "Terraform lets you declare cloud infrastructure like S3 and ECS in code so environments are repeatable instead of clicked manually. GitHub Actions automatically runs tests on every push and deploys verified builds.",
    recallTest: [
      {
        question: "Which AWS service is designed for storing static files, user uploads, and backups as objects?",
        options: ["EC2", "S3", "VPC", "ECR"],
        correctIndex: 1,
        explanation: "Amazon S3 (Simple Storage Service) is object storage; ECR stores Docker container images.",
      },
    ],
  },
];
