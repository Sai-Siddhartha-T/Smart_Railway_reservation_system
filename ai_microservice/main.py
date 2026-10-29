import os
import re
import requests
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("railway-ai")

app = FastAPI(title="Railway AI Travel Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prometheus metrics
REQUEST_COUNT = Counter('ai_requests_total', 'Total AI requests', ['endpoint', 'status'])
REQUEST_LATENCY = Histogram('ai_request_latency_seconds', 'AI request latency', ['endpoint'])

class TravelQuery(BaseModel):
    prompt: Optional[str] = None
    question: Optional[str] = None
    message: Optional[str] = None
    query: Optional[str] = None

# Helper to call backend API
def get_backend_url() -> str:
    return os.getenv('BACKEND_URL', 'http://backend:8080/api')

def backend_get(path: str, params: dict = None) -> Any:
    base = get_backend_url()
    url = f"{base}{path}"
    try:
        resp = requests.get(url, params=params, timeout=5)
        resp.raise_for_status()
        return resp.json()
    except Exception as e:
        logger.warning(f"Backend call failed to {url}: {e}")
        return None

def tool_search_trains(source: str, destination: str):
    return backend_get('/trains/search', {'source': source, 'destination': destination})

def tool_check_availability(train_id: int):
    return backend_get(f'/trains/{train_id}/availability')

def tool_lookup_reservation(code: str):
    return backend_get(f'/reservations/{code}')

def tool_list_all_trains():
    return backend_get('/trains')

def smart_fallback_assistant(query_text: str) -> str:
    """Intelligent fallback assistant when Groq API key is not configured or unavailable."""
    q = query_text.lower()

    # Check for PNR / reservation lookup
    pnr_match = re.search(r'\b(pnr-[a-z0-9]+|[a-z0-9]{8})\b', q)
    if "pnr" in q or "status" in q or "reservation" in q:
        if pnr_match:
            pnr = pnr_match.group(1).upper()
            data = tool_lookup_reservation(pnr)
            if data:
                return (f"Found Reservation [{pnr}]: Passenger: {data.get('passengerName')}, "
                        f"Train: {data.get('train', {}).get('name', 'Express')} ({data.get('train', {}).get('trainNumber')}), "
                        f"Seat Class: {data.get('seatClass')}, Status: {data.get('status')}.")
            else:
                return f"No reservation was found with code '{pnr}'. Please verify the PNR code and try again."

    # Check for train search between stations
    stations = ["pune", "mumbai", "delhi", "jaipur", "goa", "bangalore", "chennai", "kolkata"]
    found_stations = [s for s in stations if s in q]
    
    if len(found_stations) >= 2:
        src, dst = found_stations[0].capitalize(), found_stations[1].capitalize()
        trains = tool_search_trains(src, dst)
        if trains and len(trains) > 0:
            resp_lines = [f"Here are the available trains from {src} to {dst}:"]
            for t in trains:
                resp_lines.append(
                    f"• {t.get('trainNumber')} - {t.get('name')}: Departs {t.get('departureTime')} | "
                    f"Arrives {t.get('arrivalTime')} ({t.get('duration', '4h')}) | "
                    f"Seats: {t.get('totalSeats')} | Classes: {t.get('classes')} | Fare: ₹{t.get('fare', 1000)}"
                )
            return "\n".join(resp_lines)
        else:
            return f"Currently no direct trains are scheduled between {src} and {dst} in our database. You may check all trains on the Search page."

    # General overview or list of trains
    if "all trains" in q or "list" in q or "which trains" in q or "available" in q or "find" in q:
        all_trains = tool_list_all_trains()
        if all_trains and len(all_trains) > 0:
            resp_lines = ["Here are the currently active trains in the network:"]
            for t in all_trains:
                resp_lines.append(
                    f"• Train {t.get('trainNumber')} ({t.get('name')}): {t.get('sourceStation')} → {t.get('destinationStation')} "
                    f"[{t.get('departureTime')} - {t.get('arrivalTime')}], {t.get('totalSeats')} seats remaining."
                )
            return "\n".join(resp_lines)

    return (
        "I am your AI Railway Travel Assistant! I can help you search trains, check live seat availability, "
        "and track your PNR reservation status. Try asking: \n"
        "- 'Find trains from Pune to Mumbai'\n"
        "- 'What trains are available?'\n"
        "- 'Lookup reservation PNR-XXXXXXXX'"
    )

def call_groq_or_fallback(user_text: str) -> str:
    api_key = os.getenv('GROQ_API_KEY')
    model = os.getenv('GROQ_MODEL', 'llama-3.3-70b-versatile')

    if not api_key or api_key.strip() == "" or api_key == "placeholder_key" or api_key == "your_groq_api_key_here":
        logger.info("Using smart rule-based AI assistant (GROQ_API_KEY not set).")
        return smart_fallback_assistant(user_text)

    try:
        from langchain_groq import ChatGroq
        from langchain.prompts import PromptTemplate
        from langchain.chains import LLMChain

        # Enrich prompt with real live backend data if query asks for trains
        context = ""
        trains = tool_list_all_trains()
        if trains:
            context = f"Live Database Trains:\n" + "\n".join(
                [f"- Train {t.get('trainNumber')} ({t.get('name')}): {t.get('sourceStation')} to {t.get('destinationStation')}, "
                 f"Departure: {t.get('departureTime')}, Arrival: {t.get('arrivalTime')}, Seats: {t.get('totalSeats')}, "
                 f"Classes: {t.get('classes')}, Fare: {t.get('fare')}" for t in trains]
            )

        llm = ChatGroq(temperature=0.2, model_name=model, groq_api_key=api_key, max_retries=1)
        template = """You are an expert AI Railway Travel Assistant.
Use the following live railway system data to accurately answer passenger queries.
Always provide truthful train numbers, stations, timings, seat availability, and fares from the data.
Never invent imaginary trains, seats, or PNR numbers.

{context}

Passenger Query: {query}
Assistant Response:"""
        prompt = PromptTemplate(template=template, input_variables=["context", "query"])
        chain = LLMChain(llm=llm, prompt=prompt)
        return chain.run(context=context, query=user_text)
    except Exception as e:
        logger.error(f"Groq invocation failed: {e}. Falling back to internal engine.")
        fallback = smart_fallback_assistant(user_text)
        return f"{fallback}\n\n*(Note: Groq upstream returned an error or reached rate limit, response served via local intelligent assistant)*"

@app.post("/assistant")
@app.post("/chat")
async def assistant_endpoint(query: TravelQuery):
    user_text = query.prompt or query.question or query.message or query.query or ""
    if not user_text.strip():
        raise HTTPException(status_code=400, detail="Query prompt cannot be empty.")

    with REQUEST_LATENCY.labels(endpoint="/assistant").time():
        try:
            reply = call_groq_or_fallback(user_text)
            REQUEST_COUNT.labels(endpoint="/assistant", status="200").inc()
            return {
                "reply": reply,
                "answer": reply,
                "model": os.getenv('GROQ_MODEL', 'llama-3.3-70b-versatile')
            }
        except Exception as e:
            REQUEST_COUNT.labels(endpoint="/assistant", status="500").inc()
            raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health():
    return {"status": "ok", "service": "railway-ai-microservice"}

@app.get("/metrics")
async def metrics():
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
