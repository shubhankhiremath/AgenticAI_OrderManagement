# OrderOps AI

# OrderOps AI

[![Live Demo](https://shields.io)](https://agenticordermanagment.netlify.app/)

**Live Demo:** [orderops-ai.vercel.app](https://agenticordermanagment.netlify.app/)


## Preview

### Operational Dashboard
![OrderOps Dashboard](<img width="1917" height="831" alt="image" src="https://github.com/user-attachments/assets/6b771bec-447b-4490-b17f-64b9aac8f5f4" />) 


### AI Order Assistant
![OrderOps AI Assistant](<img width="1917" height="845" alt="image" src="https://github.com/user-attachments/assets/62d6a9c2-7972-4fdd-9525-807b76046576" />
)




OrderOps AI is an end-to-end demo project for exploring e-commerce order operations with AI. It combines a FastAPI backend, a React dashboard, a SQLite database loaded from Olist CSV files, a LangGraph-based agent, and a ChromaDB policy retrieval layer.

The app is designed to answer order-related questions, inspect order status and delivery timelines, evaluate demo exceptions, and create simulated support tickets using real order data plus synthetic policy documents.

## Project purpose

This project helps demonstrate how a business-facing order assistant can:

- query order details from a relational database
- check delivery and payment exception rules
- retrieve business policies through RAG
- use a Gemini-powered agent to respond with tool-based reasoning
- surface aggregated operational metrics in a frontend dashboard

It is built as a portfolio-style application using real Olist public dataset tables and synthetic demo rules for policy and exception handling.

## Repository structure

```text
Project_order_managment/
├── .env.example
├── .gitignore
├── Agentic_Order_Management.ipynb
├── .python-version
├── pyproject.toml
├── README.md
├── pytest.ini
├── requirements.txt
├── requirements-full.txt
├── vercel.json
├── backend/
│   ├── __init__.py
│   ├── config.py
│   ├── logging_setup.py
│   ├── main.py
│   ├── agent/
│   │   ├── __init__.py
│   │   ├── graph.py
│   │   ├── llm.py
│   │   └── prompts.py
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes.py
│   ├── database/
│   │   ├── __init__.py
│   │   ├── base.py
│   │   ├── import_data.py
│   │   ├── models.py
│   │   └── session.py
│   ├── rag/
│   │   ├── __init__.py
│   │   ├── ingest.py
│   │   └── retriever.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── api.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── dashboard_service.py
│   │   ├── exception_service.py
│   │   ├── order_service.py
│   │   └── ticket_service.py
│   └── tools/
│       ├── __init__.py
│       └── order_tools.py
├── data/
│   └── chroma/
├── dataset/
│   ├── olist_customers_dataset.csv
│   ├── olist_geolocation_dataset.csv
│   ├── olist_order_items_dataset.csv
│   ├── olist_order_payments_dataset.csv
│   ├── olist_order_reviews_dataset.csv
│   ├── olist_orders_dataset.csv
│   ├── olist_products_dataset.csv
│   ├── olist_sellers_dataset.csv
│   ├── product_category_name_translation.csv
│   └── ...
├── docs/
│   └── dataset_analysis.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   ├── public/
│   └── src/
│       ├── App.tsx
│       ├── index.css
│       ├── main.tsx
│       ├── api/
│       │   ├── client.ts
│       │   └── types.ts
│       ├── components/
│       │   ├── AppLayout.tsx
│       │   └── ui/
│       │       └── Icons.tsx
│       ├── lib/
│       │   ├── constants.ts
│       │   └── format.ts
│       └── pages/
│           ├── AssistantPage.tsx
│           ├── DashboardPage.tsx
│           ├── ExceptionsPage.tsx
│           ├── NotFoundPage.tsx
│           ├── OrdersPage.tsx
│           ├── PoliciesPage.tsx
│           └── SupportPage.tsx
├── knowledge_base/
│   ├── cancellation_policy.md
│   ├── customer_support_policy.md
│   ├── delivery_sla.md
│   ├── exception_handling.md
│   ├── payment_policy.md
│   ├── refund_policy.md
│   ├── return_policy.md
│   └── shipping_policy.md
├── tests/
│   ├── __init__.py
│   ├── conftest.py
│   └── test_database_and_tools.py
└── _build_notebook.py
```

## How the application works

### 1. Data and database layer

The project loads Olist CSV files into a local SQLite database using SQLAlchemy.

Key pieces:

- `backend/database/models.py` defines the schema for customers, products, sellers, orders, items, payments, reviews, and support tickets.
- `backend/database/import_data.py` verifies required CSV files, validates columns, and imports records into SQLite.
- `backend/database/session.py` sets up the engine and database session.

This gives the app a relational source of truth for order questions and operational analytics.

### 2. Service layer

The backend services wrap the database queries and business rules:

- `backend/services/order_service.py` handles order lookups, customer searches, delivery data, item details, payments, and reviews.
- `backend/services/exception_service.py` evaluates demo exception rules such as delayed delivery or mismatched payment totals.
- `backend/services/ticket_service.py` creates simulated support tickets stored in the database.
- `backend/services/dashboard_service.py` aggregates status and exception metrics for the UI.

### 3. AI agent and tools

The agent layer is built with LangChain and LangGraph.

- `backend/agent/graph.py` creates the state graph and runs the conversation loop.
- `backend/agent/llm.py` builds the Gemini model.
- `backend/agent/prompts.py` defines the system prompt and guardrails for the assistant.

The assistant uses a tool-calling workflow with a set of order and policy tools defined in `backend/tools/order_tools.py`.

The implemented tools include:

- `get_order_status`
- `get_order_details`
- `get_customer_orders`
- `search_order_by_customer`
- `get_order_items`
- `get_payment_details`
- `get_delivery_information`
- `check_delivery_exception`
- `get_order_reviews`
- `create_support_ticket`
- `search_business_policies`

These tools let the agent use real data instead of guessing.

### 4. RAG layer

The project includes a retrieval layer over business policy documents.

- `backend/rag/ingest.py` loads markdown files from `knowledge_base/` and stores chunked documents in ChromaDB.
- `backend/rag/retriever.py` selects the configured retrieval strategy.
- Local development and the full Docker setup use ChromaDB with Sentence Transformers.
- Render Free sets `POLICY_RETRIEVER=keyword` to use lightweight lexical matching
  and avoid downloading/running a local embedding model.

The policy files are demo documents such as:

- `shipping_policy.md`
- `delivery_sla.md`
- `return_policy.md`
- `refund_policy.md`
- `cancellation_policy.md`
- `payment_policy.md`
- `exception_handling.md`
- `customer_support_policy.md`

These are synthetic demo rules and not official Olist policies.

### 5. API layer

The FastAPI backend exposes REST endpoints through `backend/api/routes.py` and the app entry point in `backend/main.py`.

Main routes include:

- `GET /health`
- `POST /api/chat`
- `GET /api/orders/{order_id}`
- `GET /api/orders/{order_id}/status`
- `GET /api/orders/{order_id}/items`
- `GET /api/orders/{order_id}/exceptions`
- `POST /api/support-tickets`
- `GET /api/dashboard`

These endpoints support both direct programmatic use and the React frontend.

### 6. Frontend layer

The frontend is a Vite + React app configured in `frontend/`.

Routes in `frontend/src/App.tsx` include:

- `/` — dashboard overview
- `/assistant` — AI assistant page
- `/orders` — order search and details
- `/exceptions` — exception overview
- `/policies` — policy retrieval view
- `/support` — support-ticket flow

The dashboard uses the backend `/api/dashboard` endpoint to display totals and status summaries.

## Main technologies

The project uses the following stack:

- Python
- FastAPI
- SQLAlchemy
- SQLite
- LangChain
- LangGraph
- Google Gemini
- ChromaDB
- Sentence Transformers
- React
- Vite
- TypeScript
- Pandas
- Pytest

## Setup and run

### Vercel backend deployment

Vercel installs its dependencies from the `[project].dependencies` list in
`pyproject.toml`; keep this list in sync with the runtime dependencies in
`requirements.txt`. The build script imports the checked-in Olist CSV files
into a SQLite seed database and bundles it with the Python function. At runtime,
the function copies that seed to `/tmp`, which is writable but ephemeral.
Render's Docker deployment uses a separate lightweight dependency file;
local/Compose deployment uses `requirements-full.txt`.

In the Vercel project settings:

- Set the **Root Directory** to the repository root.
- Use the Python framework preset and leave the dashboard's Build Command
  override blank. The checked-in `vercel.json` runs
  `python -m backend.vercel_build`.
- Set `GEMINI_API_KEY` as an environment variable for Production (and Preview
  if you use it). Do not set it in Netlify or commit it.
- If setting `DATABASE_URL` manually, use `sqlite:////tmp/olist.db`. Otherwise,
  the app selects that path automatically in Vercel.
- Set `FRONTEND_URL` to the exact Netlify site origin, such as
  `https://your-site.netlify.app`.

After changing the code or project environment variables, redeploy from the
latest commit. Test `https://YOUR-VERCEL-DOMAIN/health` first; it should return
`{"status":"ok"}`. Then test `/api/dashboard`. The seed order data is restored
on each cold start, but created support tickets and chat history may disappear
when the serverless function restarts.

Vercel function logs are available in the deployment's **Logs** tab. If
`/health` still returns `FUNCTION_INVOCATION_FAILED`, inspect the runtime error
there; CORS and the Netlify frontend URL cannot fix a function that fails to
start.

### Deploy API on Render and frontend on Netlify

Commit and push the project to GitHub first. This repository includes
[render.yaml](./render.yaml) for the API and [netlify.toml](./netlify.toml) for
the frontend.

#### 1. Deploy the backend to Render

1. In Render, choose **New → Blueprint**, connect the GitHub repository, and
   apply the blueprint. It uses the Free web service plan and builds the API
   with `Dockerfile.render`.
2. Enter a new `GEMINI_API_KEY` when prompted. Keep the key only in Render's
   environment settings, never in the frontend or Git.
3. Wait for the first deployment to finish. The image build imports the CSVs
   into a seeded SQLite database. At runtime, the app copies this database to
   `/tmp` and uses lightweight keyword policy lookup instead of ChromaDB and
   Sentence Transformers. Copy the service URL, for example
   `https://orderops-api.onrender.com`.

The backend health check is `https://YOUR-RENDER-SERVICE.onrender.com/health`.
The generated API docs are available at `/docs`. Render Free services sleep
after 15 minutes without traffic, so the first request after a sleep can take
about a minute while the service starts. Local changes, including demo support
tickets in `/tmp/olist.db`, are ephemeral and can disappear when Render restarts
the service. The baked-in sample order data is restored from the image each time.
This plan is intended for a prototype, not continuous production availability.

#### 2. Deploy the frontend to Netlify

1. In Netlify, choose **Add new site → Import an existing project** and connect
   the same GitHub repository. Netlify reads `netlify.toml`; its build settings
   are base directory `frontend`, command `npm run build`, and publish directory
   `dist`.
2. In the Netlify site environment variables, add:

   ```text
   VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com
   ```

   Use the real Render URL with no trailing slash. This URL is public and is
   not a secret. Trigger a new Netlify deploy after adding or changing it.
3. Copy the deployed Netlify site URL, such as
   `https://your-orderops-site.netlify.app`.

#### 3. Connect CORS and verify

In the Render service's environment settings, set `FRONTEND_URL` to the exact
Netlify origin (scheme included, no path), for example
`https://your-orderops-site.netlify.app`. If you also use a custom frontend
domain, add it to `CORS_ORIGINS` as a comma-separated origin. Save the settings
and redeploy/restart the Render service.

Then open the Netlify URL and test the dashboard, order search, keyword-based
policy page, and assistant. A useful sample order ID is
`e481f51cbdc54678b7cc49136f2d6af7`. The backend health endpoint should return
`{"status":"ok"}`. If browser requests fail, verify the Render `FRONTEND_URL`
matches the Netlify origin exactly and that Netlify's `VITE_API_URL` has no
trailing slash.

This prototype intentionally has no authentication. Its API and simulated
support-ticket creation are public, and chat requests can consume your Gemini
quota. Keep it on sample data, set a Gemini usage limit, and revoke any API key
that was previously exposed.

### Prototype deployment with Docker

This image serves the production React frontend and FastAPI backend from the same
origin. The prototype intentionally has no login or authorization. Anyone who can
reach it can view the sample Olist data, use the Gemini assistant (if configured),
and create simulated support tickets. Do not connect it to live customer or order
data, and set a Gemini usage budget before exposing it publicly.

1. Install Docker Desktop (or Docker Engine with Compose).
2. Create the local environment file and add your own Gemini key:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Build and start the app:

   ```powershell
   docker compose up --build
   ```

4. Open [http://localhost:8000](http://localhost:8000). The API health check is
   available at [http://localhost:8000/health](http://localhost:8000/health).

On first start, the container imports the included CSV dataset and builds the
policy search index. This can take several minutes and needs internet access to
download the sentence-transformer model. Subsequent starts reuse the `orderops-data`
volume. Keep this volume mounted at `/data` on a hosting provider; it contains the
SQLite database, policy index, and model cache. The prototype is designed for one
app instance because its SQLite data and conversation memory are local to that
instance. The image includes machine-learning dependencies and the sample dataset;
choose a host with enough memory and disk for the initial import and model setup.

For a container hosting platform, deploy this repository using its Docker
deployment option, provide `GEMINI_API_KEY` as a secret environment variable,
mount persistent storage at `/data`, and let the platform provide `PORT`. Keep
the app at one instance. If the Gemini key is omitted, the dashboard and order
lookup still work, but AI chat will not.

### Local development

### 1. Create a virtual environment

```bash
python -m venv .venv
```

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS/Linux:

```bash
source .venv/bin/activate
```

### 2. Install Python dependencies

```bash
pip install -r requirements-full.txt
```

### 3. Configure environment variables

Copy the example file and add a valid Gemini API key:

```bash
copy .env.example .env
```

Then update `.env` with your key and any required values.

### 4. Load the dataset into SQLite

```bash
python -m backend.database.import_data
```

This validates the Olist CSV files and imports the tables used by the application.

### 5. Ingest knowledge base files

```bash
python -m backend.rag.ingest
```

This creates the local ChromaDB vector store for policy retrieval.

### 6. Start the backend

```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

### 7. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies API requests to `http://localhost:8000`.

## Configuration

Project settings are defined in `backend/config.py` and loaded from `.env`.

Important settings include:

- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `DATABASE_URL`
- `CHROMA_PATH`
- `DATASET_DIR`
- `KNOWLEDGE_BASE_DIR`
- `DATASET_AS_OF_DATE`
- `LONG_DELIVERY_DAYS`
- `AGENT_RECURSION_LIMIT`
- `LOG_LEVEL`
- `POLICY_RETRIEVER` (`chroma` locally or `keyword` for the Render Free image)

## Testing

The project includes a pytest suite in `tests/`.

Run it with:

```bash
pytest
```

The tests cover database setup, imported row counts, order queries, exception logic, and ticket creation behavior.

## Notebook walkthrough

The repository includes `Agentic_Order_Management.ipynb`, which is a notebook walkthrough for:

- loading the Olist dataset
- configuring the environment
- ingesting policy documents
- testing backend tools directly
- running the AI agent on demo scenarios

## Notes

This project is a demo application for teaching and prototyping an order operations assistant. It uses real Olist order data and synthetic business policy documents for demonstration purposes.

It is not a production billing, payment, or customer-support system, and the policy and exception logic should be treated as demo behavior rather than official business rules. The deployment intentionally has no authentication and is not suitable for confidential or live customer data.
