from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from agents.ops_agent import run_agent, load_case_records, load_customer_data, load_all_documents

router = APIRouter()


class QueryRequest(BaseModel):
    question: str
    context: Optional[dict] = None  # optional: musteri_id, vaka_id etc.


class QueryResponse(BaseModel):
    answer: str
    sources_used: list[str]
    routing_reason: str


@router.post("/query", response_model=QueryResponse)
async def query_agent(request: QueryRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Soru boş olamaz")
    if len(request.question) > 2000:
        raise HTTPException(status_code=400, detail="Soru çok uzun (max 2000 karakter)")

    try:
        result = run_agent(request.question)
        return QueryResponse(
            answer=result["answer"],
            sources_used=result["sources_used"],
            routing_reason=result["routing_reason"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent hatası: {str(e)}")


@router.get("/cases")
async def list_cases(limit: int = 20):
    """Vaka listesini döndür."""
    cases = load_case_records()
    return {"cases": cases[:limit], "total": len(cases)}


@router.get("/customers")
async def list_customers():
    """Müşteri listesini döndür."""
    customers = load_customer_data()
    return {"customers": customers}


@router.get("/docs")
async def list_docs():
    """Doküman listesini döndür."""
    docs = load_all_documents()
    return {"documents": [{"name": k, "size": len(v)} for k, v in docs.items()]}


@router.get("/cases/{vaka_id}")
async def get_case(vaka_id: str):
    """Belirli bir vakayı döndür."""
    cases = load_case_records()
    for case in cases:
        if case["vaka_id"] == vaka_id:
            return case
    raise HTTPException(status_code=404, detail=f"Vaka bulunamadı: {vaka_id}")


@router.get("/customers/{musteri_id}")
async def get_customer(musteri_id: str):
    """Belirli bir müşteriyi döndür."""
    customers = load_customer_data()
    for c in customers:
        if c["musteri_id"] == musteri_id:
            return c
    raise HTTPException(status_code=404, detail=f"Müşteri bulunamadı: {musteri_id}")
