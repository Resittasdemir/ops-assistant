import os
import json
import csv
import re
import urllib.request
import urllib.error
from pathlib import Path

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_MODEL = "llama-3.1-8b-instant"

DATA_DIR = Path(__file__).parent.parent / "data"
DOCS_DIR = DATA_DIR / "docs"
STRUCTURED_DIR = DATA_DIR / "structured"


def load_all_documents():
    docs = {}
    for f in DOCS_DIR.glob("*.md"):
        docs[f.name] = f.read_text(encoding="utf-8")
    return docs

def load_case_records():
    records = []
    with open(STRUCTURED_DIR / "siparis_vakalari.csv", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            records.append(row)
    return records

def load_customer_data():
    with open(STRUCTURED_DIR / "musteri_segmentleri.json", encoding="utf-8") as f:
        data = json.load(f)
    return data["musteriler"]


def call_hf(prompt, max_tokens=600):
    if not GROQ_API_KEY:
        return "[GROQ_API_KEY ayarlanmamış]"

    import requests
    try:
        resp = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": GROQ_MODEL,
                "messages": [{"role": "user", "content": prompt}],
                "max_tokens": max_tokens,
                "temperature": 0.3,
            },
            timeout=60
        )
        if resp.status_code == 401:
            return "GROQ MODEL geçersiz."
        if resp.status_code != 200:
            return f"API Hatası {resp.status_code}: {resp.text[:300]}"
        return resp.json()["choices"][0]["message"]["content"].strip()
    except Exception as e:
        return f"Bağlantı hatası: {str(e)}"


DOC_KEYWORDS = ["prosedür","politika","kural","nasıl","hangi","onay","onaylanmalı","süreç","adım","eskalasyon","iade","değişim","kargo","fraud","itiraz","gecikme","şikayet","istisna","limit","yetki"]
CASE_KEYWORDS = ["vaka","benzer","geçmiş","daha önce","örnek","kaç","toplam","açık","kapalı","sonuç","karar","olmuş mu","var mı","iade","kargo","gecikme","itiraz","fraud","şikayet"]
CUSTOMER_KEYWORDS = ["müşteri","segment","gold","standart","vip","istisna","özel","öncelikli","kupon","iade süresi"]
KNOWN_CUSTOMERS = ["ahmet yılmaz","ayşe kara","mehmet demir","zeynep çelik","can öztürk","fatma şahin","ali koç","elif arslan","burak yıldız","selin aydın"]

def route_query(question):
    q = question.lower()
    sources = []
    reasons = []
    doc_score = sum(1 for kw in DOC_KEYWORDS if kw in q)
    case_score = sum(1 for kw in CASE_KEYWORDS if kw in q)
    customer_score = sum(1 for kw in CUSTOMER_KEYWORDS if kw in q)
    if any(name in q for name in KNOWN_CUSTOMERS):
        customer_score += 3
        case_score += 2
    if re.search(r'vaka-\d{4}-\d{3}', q):
        case_score += 5
    if doc_score > 0:
        sources.append("docs"); reasons.append("prosedür/politika sorusu")
    if case_score > 0:
        sources.append("cases"); reasons.append("geçmiş vaka sorgusu")
    if customer_score > 0:
        sources.append("customers"); reasons.append("müşteri bilgisi gerekli")
    if not sources:
        sources = ["docs","cases","customers"]; reasons.append("genel soru")
    return list(dict.fromkeys(sources)), " + ".join(reasons)


def search_docs(question):
    docs = load_all_documents()
    q_words = set(re.sub(r'[^\w\s]','',question.lower()).split()) - {"bir","bu","için","ile","ve","mi","mı"}
    results = []
    for fname, content in docs.items():
        sections = re.split(r'\n#{1,3} ', content)
        for section in sections:
            lines = section.strip().split('\n')
            if not lines: continue
            title = lines[0].strip('# ').strip()
            body = '\n'.join(lines[1:]).strip()
            score = len(q_words & set(re.sub(r'[^\w\s]','',(title+' '+body).lower()).split()))
            if score > 0:
                results.append({"source": fname, "title": title, "content": body[:500], "score": score})
    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:4]

def search_cases(question):
    cases = load_case_records()
    q = question.lower()
    q_words = set(re.sub(r'[^\w\s]','',q).split()) - {"bir","bu","için","ile","ve"}
    scored = []
    for case in cases:
        score = sum(1 for w in q_words if w in " ".join(case.values()).lower())
        if case["musteri_adi"].lower() in q: score += 5
        if case["vaka_id"].lower() in q: score += 10
        if score > 0: scored.append((score, case))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [c for _, c in scored[:6]]

def search_customers(question):
    customers = load_customer_data()
    q = question.lower()
    results = []
    for c in customers:
        score = 0
        if c["musteri_adi"].lower() in q: score += 10
        if c["musteri_id"].lower() in q: score += 10
        if c["segment"].lower() in q: score += 2
        if score > 0: results.append((score, c))
    results.sort(key=lambda x: x[0], reverse=True)
    return [c for _, c in results[:3]] if results else customers[:5]

def build_context(sources, question):
    parts = []
    labels = []
    if "docs" in sources:
        docs = search_docs(question)
        if docs:
            parts.append("=== PROSEDÜR VE POLİTİKA ===")
            for d in docs:
                parts.append(f"[{d['source']}] {d['title']}:\n{d['content']}")
            labels.append("Politika/Prosedür Dokümanları")
    if "cases" in sources:
        cases = search_cases(question)
        if cases:
            parts.append("\n=== GEÇMIŞ VAKALAR ===")
            for c in cases:
                parts.append(f"• {c['vaka_id']} | {c['musteri_adi']} ({c['segment']}) | {c['kategori']} | Sonuç: {c['sonuc']} | İstisna: {c['tutar']} TL | {c['notlar']}")
            labels.append("Geçmiş Vaka Kayıtları")
    if "customers" in sources:
        customers = search_customers(question)
        if customers:
            parts.append("\n=== MÜŞTERİ BİLGİSİ ===")
            for c in customers:
                flags = [k for k,v in {"Öncelikli":c["oncelikli_destek"],"Oto.Kupon":c["otomatik_kupon_hakki"]}.items() if v]
                parts.append(f"• {c['musteri_adi']} ({c['musteri_id']}) | {c['segment']} | Max İade: {c['max_iade_tutari_tl']} TL | İade Süresi: {c['iade_suresi_gun']} gün | {', '.join(flags) or 'Standart'}")
            labels.append("Müşteri Segmentleri")
    return "\n".join(parts), labels


def generate_answer(question, context):
    if not context.strip():
        return "Bu soruyla ilgili kayıtlarda yeterli bilgi bulunamadı.\n\nDaha iyi sonuç için müşteri adı, vaka numarası veya işlem tutarını belirtin."
    prompt = (
        "Sen bir iç operasyon asistanısın. "
        "Aşağıdaki bilgileri kullanarak soruyu Türkçe, net ve eyleme dönüştürülebilir şekilde yanıtla. "
        "Hangi kurala veya kayıta dayandığını belirt.\n\n"
        f"{context}\n\nSORU: {question}"
    )
    return call_hf(prompt)


def run_agent(question):
    sources, routing_reason = route_query(question)
    context, source_labels = build_context(sources, question)
    answer = generate_answer(question, context)
    return {
        "answer": answer,
        "sources_used": source_labels,
        "routing_reason": routing_reason,
        "raw_sources": sources
    }
