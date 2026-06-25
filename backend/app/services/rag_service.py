"""
EcoCampus AI — RAG Service
Integrates ChromaDB + LangChain + IBM Granite (Watsonx.ai) for
Retrieval-Augmented Generation over sustainability knowledge base.
Falls back to a smart mock if API key is not configured.
"""
import os
import json
import random
import heapq
import threading
from typing import Optional
from app.core.config import settings

# ── Lazy imports to avoid startup crashes if libs are missing ──────────────
try:
    import chromadb
    from chromadb.config import Settings as ChromaSettings
    CHROMA_AVAILABLE = True
except ImportError:
    CHROMA_AVAILABLE = False

try:
    from sentence_transformers import SentenceTransformer
    ST_AVAILABLE = True
except ImportError:
    ST_AVAILABLE = False

try:
    from ibm_watsonx_ai.foundation_models import ModelInference
    from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams
    WATSONX_AVAILABLE = True
except ImportError:
    WATSONX_AVAILABLE = False


# ── Knowledge base seeded directly in code (no PDF needed for demo) ──────
SUSTAINABILITY_KB = [
    {
        "id": "doc1",
        "title": "Chennai Municipal Solid Waste Rules",
        "content": (
            "Chennai Corporation mandates source segregation of waste into: "
            "wet waste (food scraps, garden waste), dry waste (paper, plastic, metal, glass), "
            "and domestic hazardous waste (batteries, medicines, paint). "
            "Blue bins are for dry waste; Green bins for wet waste. "
            "E-waste must be deposited at designated collection centres. "
            "Composting of wet waste is encouraged at the source under the 'Compost at Home' initiative."
        ),
    },
    {
        "id": "doc2",
        "title": "Tamil Nadu Energy Conservation Policy",
        "content": (
            "Tamil Nadu Energy Development Agency (TEDA) promotes renewable energy adoption. "
            "Educational institutions are mandated to reduce energy intensity by 5% per year. "
            "BEE star-rated appliances must be used in government and aided institutions. "
            "Solar rooftop panels are subsidised up to 30% for educational campuses. "
            "Energy audits are compulsory every 3 years for buildings >500 kW connected load."
        ),
    },
    {
        "id": "doc3",
        "title": "IGBC Green Campus Rating Guidelines",
        "content": (
            "IGBC Green Campus certification evaluates: sustainable site, water efficiency, "
            "energy efficiency, materials & resources, and indoor environmental quality. "
            "A platinum rating requires at least 75 points out of 100. "
            "Water recycling through STPs, rainwater harvesting, and solar energy generation "
            "contribute significantly to the rating. Campuses should target 30% water reduction "
            "and 20% energy reduction compared to baseline."
        ),
    },
    {
        "id": "doc4",
        "title": "Water Conservation Manual for Colleges",
        "content": (
            "Colleges in Chennai should install dual-flush toilets and sensor-based taps. "
            "The average water consumption benchmark for Indian colleges is 45 litres/student/day. "
            "Rainwater harvesting is mandatory per Tamil Nadu ground water regulation. "
            "Grey water from labs and canteens should be treated and reused for gardening. "
            "Leak detection audits should be conducted every quarter. "
            "STP (Sewage Treatment Plant) treated water must be reused for toilet flushing and horticulture."
        ),
    },
    {
        "id": "doc5",
        "title": "Carbon Footprint Methodology (GHG Protocol)",
        "content": (
            "Carbon footprint is measured in CO2 equivalent (CO2e). "
            "Scope 1: Direct emissions from owned sources (diesel generators, canteen LPG). "
            "Scope 2: Indirect emissions from purchased electricity (Tamil Nadu grid: 0.82 kgCO2e/kWh). "
            "Scope 3: Other indirect emissions (commuting, supply chain, waste). "
            "1 kg of food waste generates ~0.9 kg CO2e via landfill decomposition. "
            "A car trip of 10 km emits approximately 1.7 kg CO2e. "
            "Planting one tree sequesters ~21 kg CO2 per year."
        ),
    },
    {
        "id": "doc6",
        "title": "Air Quality & Health in Urban Chennai",
        "content": (
            "Chennai's AQI frequently reaches Moderate (51–100) during peak traffic hours. "
            "PM2.5 is the primary pollutant near industrial zones and construction sites. "
            "Indoor air quality in college buildings can be improved with HEPA filters and plants. "
            "The WHO guideline for PM2.5 is 15 μg/m³ (annual mean). "
            "Green cover on campus reduces ambient temperature by 2–4°C (urban heat island effect). "
            "Students should avoid outdoor exercise when AQI exceeds 150 (Unhealthy)."
        ),
    },
    {
        "id": "doc7",
        "title": "National Water Mission & SDG 6",
        "content": (
            "SDG 6 aims for universal access to safe water and sanitation by 2030. "
            "India's National Water Mission targets 20% improvement in water use efficiency. "
            "Per capita water availability in India has fallen from 1816 m³ (2001) to 1545 m³ (2021). "
            "Freshwater conservation strategies include drip irrigation, rainwater harvesting, "
            "wetland conservation, and reducing industrial water pollution. "
            "Chennai has faced severe water crises; Day Zero in 2019 led to policy changes."
        ),
    },
    {
        "id": "doc8",
        "title": "Sustainable Development Goals Overview",
        "content": (
            "The 17 SDGs were adopted by the UN in 2015 as part of the 2030 Agenda. "
            "SDG 11 (Sustainable Cities): Make cities inclusive, safe, resilient, sustainable. "
            "SDG 7 (Clean Energy): Ensure affordable, reliable, sustainable modern energy. "
            "SDG 13 (Climate Action): Take urgent action to combat climate change. "
            "SDG 12 (Responsible Consumption): Ensure sustainable consumption and production patterns. "
            "AI can accelerate SDG progress through predictive analytics, resource optimisation, and awareness."
        ),
    },
]


class RAGService:
    """
    Retrieval-Augmented Generation service.
    Uses ChromaDB for vector search and IBM Granite for generation.
    Falls back to keyword search + mock LLM when API keys are absent.
    """

    def __init__(self):
        self._client = None          # retain reference to prevent orphaned resources
        self._collection = None
        self._embedder = None
        self._watsonx_model = None
        self._initialized = False
        self._init_lock = threading.Lock()  # prevents double-init on concurrent requests

    # ------------------------------------------------------------------
    # Public startup hook — call from FastAPI lifespan so heavy work
    # (model download, ChromaDB setup) happens BEFORE requests arrive.
    # ------------------------------------------------------------------
    async def startup(self):
        """Run blocking initialization in a thread pool so the event loop stays free."""
        import asyncio
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, self._initialize)

    def _initialize(self):
        with self._init_lock:
            if self._initialized:
                return

        # Set up ChromaDB
        if CHROMA_AVAILABLE:
            try:
                # Retain client reference on self to ensure internal threads/handles
                # are not garbage collected when _initialize() returns
                self._client = chromadb.PersistentClient(
                    path=settings.CHROMA_PERSIST_DIR,
                    settings=ChromaSettings(anonymized_telemetry=False),
                )
                self._collection = self._client.get_or_create_collection(
                    name="ecocampus_kb",
                    metadata={"hnsw:space": "cosine"},
                )
                # Index knowledge base if collection is empty
                if self._collection.count() == 0:
                    self._index_knowledge_base()
            except Exception as e:
                print(f"[RAG] ChromaDB init warning: {e}")

        # Set up sentence transformer
        # NOTE: First run downloads ~90 MB from HuggingFace.
        # This MUST run in a background thread (see startup()), NOT on a request.
        if ST_AVAILABLE:
            try:
                print("[RAG] Loading SentenceTransformer model (may download on first run)…")
                self._embedder = SentenceTransformer("all-MiniLM-L6-v2")
                print("[RAG] SentenceTransformer ready ✓")
            except Exception as e:
                print(f"[RAG] Embedder init warning: {e}")

        # Set up Watsonx.ai
        if WATSONX_AVAILABLE and settings.WATSONX_API_KEY:
            try:
                self._watsonx_model = ModelInference(
                    model_id=settings.GRANITE_MODEL_ID,
                    credentials={
                        "apikey": settings.WATSONX_API_KEY,
                        "url": settings.WATSONX_URL,
                    },
                    project_id=settings.WATSONX_PROJECT_ID,
                    params={
                        GenParams.MAX_NEW_TOKENS: 512,
                        GenParams.TEMPERATURE: 0.3,
                        GenParams.REPETITION_PENALTY: 1.1,
                    },
                )
                print("[RAG] IBM Granite model connected via Watsonx.ai ✓")
            except Exception as e:
                print(f"[RAG] Watsonx.ai init warning: {e}")

        self._initialized = True

    def _index_knowledge_base(self):
        """Index the built-in sustainability knowledge base into ChromaDB."""
        if not self._collection:
            return
        docs = [d["content"] for d in SUSTAINABILITY_KB]
        ids = [d["id"] for d in SUSTAINABILITY_KB]
        metadatas = [{"title": d["title"]} for d in SUSTAINABILITY_KB]
        if self._embedder:
            embeddings = self._embedder.encode(docs).tolist()
            self._collection.add(
                embeddings=embeddings,
                documents=docs,
                metadatas=metadatas,
                ids=ids,
            )
        else:
            self._collection.add(documents=docs, metadatas=metadatas, ids=ids)

    def _retrieve(self, query: str, n_results: int = 3) -> list[dict]:
        """Retrieve most relevant documents for a query."""
        self._initialize()
        if self._collection:
            try:
                if self._embedder:
                    q_embed = self._embedder.encode([query]).tolist()
                    results = self._collection.query(
                        query_embeddings=q_embed, n_results=n_results
                    )
                else:
                    results = self._collection.query(
                        query_texts=[query], n_results=n_results
                    )
                docs = results["documents"][0]
                metas = results["metadatas"][0]
                return [{"content": d, "title": m["title"]} for d, m in zip(docs, metas)]
            except Exception:
                pass

        # Fallback: keyword search over built-in KB
        query_lower = query.lower()
        scored = []
        for doc in SUSTAINABILITY_KB:
            doc_score = sum(1 for word in query_lower.split() if word in doc["content"].lower())
            scored.append((doc_score, doc))
        scored.sort(key=lambda x: x[0], reverse=True)
        return [
            {"content": d["content"], "title": d["title"]}
            for _, d in scored[:n_results]
        ]

    def _generate_with_watsonx(self, prompt: str) -> str:
        """Generate answer using IBM Granite via Watsonx.ai."""
        if self._watsonx_model:
            try:
                response = self._watsonx_model.generate_text(prompt=prompt)
                return response
            except Exception as e:
                return f"[Watsonx.ai error: {e}]"
        return None

    def _mock_answer(self, question: str, context_docs: list[dict]) -> str:
        """
        High-quality context-aware mock answer synthesised from the knowledge base.
        Used when IBM Granite API key is not configured.
        Produces structured, actionable responses grounded in retrieved documents.
        """
        q_lower = question.lower()

        # Build a rich contextual answer by extracting and weaving relevant facts
        facts = []
        q_words = set(q_lower.split())
        for doc in context_docs:
            sentences = [s.strip() for s in doc["content"].split(". ") if len(s.strip()) > 25]
            # Score each sentence by keyword overlap
            for sentence in sentences:
                overlap = len(q_words & set(sentence.lower().split()))
                facts.append((overlap, sentence, doc["title"]))

        # Use heapq.nlargest to efficiently extract top matches without sorting full list in memory
        top_facts = heapq.nlargest(5, facts, key=lambda x: x[0])

        # Take the best facts, deduplicate by similarity
        selected = []
        seen_starts = set()
        for _, sentence, title in top_facts:
            start = sentence[:30].lower()
            if start not in seen_starts and len(selected) < 5:
                selected.append((sentence, title))
                seen_starts.add(start)

        if not selected:
            return (
                "Based on EcoCampus AI's sustainability knowledge base for Indian college campuses, "
                "I recommend reviewing the relevant guidelines for your query. Please consult the "
                "Chennai Corporation waste rules, Tamil Nadu energy policies, or IGBC Green Campus "
                "guidelines as appropriate. Feel free to ask a more specific question!"
            )

        # Build a well-structured answer
        intro_map = {
            "waste": "Here's what our knowledge base says about waste management",
            "segregat": "Regarding waste segregation",
            "energy": "Here's guidance on energy conservation",
            "electricity": "On electricity management and conservation",
            "water": "Here's what our knowledge base says about water conservation",
            "carbon": "On carbon footprint and emissions",
            "sdg": "Regarding the Sustainable Development Goals",
            "igbc": "On IGBC Green Campus certification",
            "solar": "On solar energy for campuses",
            "air": "On air quality management",
            "compost": "On composting and organic waste management",
        }
        intro = "Here's what our knowledge base says"
        for key, val in intro_map.items():
            if key in q_lower:
                intro = val
                break

        body_parts = []
        for i, (sentence, title) in enumerate(selected[:4]):
            if i == 0:
                body_parts.append(f"{sentence}.")
            else:
                connectors = ["Additionally,", "Furthermore,", "It is also important to note that", "According to the guidelines,"]
                connector = connectors[min(i - 1, len(connectors) - 1)]
                body_parts.append(f"{connector} {sentence.lower() if sentence[0].isupper() and i > 0 else sentence}.")

        answer_body = " ".join(body_parts)

        # Add a practical tip at the end
        tips_map = {
            "waste": "\n\n**Actionable tip**: Start by placing clearly labelled bins (Green for wet, Blue for dry, Red for hazardous) in every building on campus.",
            "energy": "\n\n**Actionable tip**: Conduct a quick energy audit — identify the top 3 energy-consuming buildings and target them first for LED upgrades and AC temperature setting to 24°C.",
            "water": "\n\n**Actionable tip**: Run a quarterly leak detection walk-through across campus buildings — even small drips add up to thousands of litres wasted per month.",
            "carbon": "\n\n**Actionable tip**: Use the Carbon Footprint Calculator in this dashboard to measure your campus's Scope 1, 2 & 3 emissions and identify the biggest reduction opportunities.",
            "sdg": "\n\n**Actionable tip**: Use the Analytics Dashboard to track your campus's progress against SDG 11, 7, 6, 12, and 13 targets in real time.",
            "solar": "\n\n**Actionable tip**: Apply for Tamil Nadu's 30% subsidy on solar rooftop installations through TEDA — it's available specifically for educational institutions.",
        }
        tip = ""
        for key, val in tips_map.items():
            if key in q_lower:
                tip = val
                break

        source_names = list({title for _, title in selected[:3]})
        sources_str = ", ".join(f"*{s}*" for s in source_names)

        return (
            f"**{intro}:**\n\n"
            f"{answer_body}"
            f"{tip}\n\n"
            f"📚 *Sources: {sources_str}*\n\n"
            f"*(Note: Connect IBM Granite via Watsonx.ai in backend/.env for more conversational responses.)*"
        )

    def query(self, question: str) -> dict:
        """
        Main RAG query: retrieve → augment → generate.
        Returns answer + sources for transparent citation.
        """
        self._initialize()

        # 1. Retrieve relevant docs
        docs = self._retrieve(question, n_results=3)

        # 2. Build prompt
        context = "\n\n".join([
            f"Source [{i+1}] — {d['title']}:\n{d['content']}"
            for i, d in enumerate(docs)
        ])
        prompt = (
            f"You are EcoCampus AI, a helpful sustainability assistant for Indian college campuses. "
            f"Use the following verified knowledge base sources to answer the question accurately and concisely.\n\n"
            f"Context:\n{context}\n\n"
            f"Question: {question}\n\n"
            f"Answer (be specific, cite sources where applicable, and include actionable advice):"
        )

        # 3. Generate answer
        answer = self._generate_with_watsonx(prompt)
        if not answer:
            answer = self._mock_answer(question, docs)

        return {
            "answer": answer,
            "sources": [{"title": d["title"], "excerpt": d["content"][:200] + "..."} for d in docs],
            "model": "IBM Granite-13B-Chat" if self._watsonx_model else "EcoCampus RAG (Mock)",
        }

    def index_document(self, doc_id: str, title: str, content: str):
        """Index a new document into the vector store."""
        self._initialize()
        if self._collection:
            if self._embedder:
                embedding = self._embedder.encode([content]).tolist()
                self._collection.add(
                    embeddings=embedding,
                    documents=[content],
                    metadatas=[{"title": title}],
                    ids=[doc_id],
                )
            else:
                self._collection.add(
                    documents=[content],
                    metadatas=[{"title": title}],
                    ids=[doc_id],
                )


# Singleton instance
rag_service = RAGService()
