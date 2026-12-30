from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="CloudBus API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BUSES = [
    {
        "id": "BUS-101",
        "name": "CloudExpress Volvo AC",
        "type": "AC Sleeper",
        "origin": "Chennai",
        "destination": "Bengaluru",
        "departure": "22:00",
        "arrival": "04:30",
        "price": 750,
        "boardingPoints": ["Koyambedu CMBT", "Guindy", "Perungalathur"],
        "droppingPoints": ["Electronic City", "Silk Board", "Majestic"],
        "sold": ["A1", "A2", "B4"],
        "blocked": ["D2"],
    },
    {
        "id": "BUS-102",
        "name": "SkyLine Multi-Axle",
        "type": "Non-AC Semi-Sleeper",
        "origin": "Chennai",
        "destination": "Hyderabad",
        "departure": "21:30",
        "arrival": "07:45",
        "price": 1100,
        "boardingPoints": ["Koyambedu CMBT", "Madhavaram"],
        "droppingPoints": ["LB Nagar", "Kukatpally", "Ameerpet"],
        "sold": ["A3", "C2"],
        "blocked": ["D4"],
    },
]

BOOKINGS = []


class BookingRequest(BaseModel):
    busId: str
    seats: list[str]
    boarding: str
    dropping: str
    date: str
    passengerName: str
    passengerPhone: str


@app.get("/")
def health():
    return {"status": "ok", "service": "CloudBus API"}


@app.get("/api/buses")
def get_buses():
    return BUSES


@app.get("/api/bookings")
def get_bookings():
    return BOOKINGS


@app.post("/api/bookings")
def create_booking(req: BookingRequest):
    bus = next((b for b in BUSES if b["id"] == req.busId), None)
    if not bus:
        raise HTTPException(status_code=404, detail="Bus not found")

    for seat in req.seats:
        if seat in bus["sold"] or seat in bus["blocked"]:
            raise HTTPException(status_code=409, detail=f"Seat {seat} is already taken")

    bus["sold"].extend(req.seats)
    total = (bus["price"] + 20) * len(req.seats)
    ticket = {
        "id": f"CB-{1001 + len(BOOKINGS)}",
        "busId": bus["id"],
        "busName": bus["name"],
        "route": f"{bus['origin']} → {bus['destination']}",
        "date": req.date,
        "departure": bus["departure"],
        "boarding": req.boarding,
        "dropping": req.dropping,
        "seats": req.seats,
        "passengerName": req.passengerName,
        "passengerPhone": req.passengerPhone,
        "total": total,
        "status": "Confirmed",
    }
    BOOKINGS.insert(0, ticket)
    return ticket


@app.post("/api/bookings/{ticket_id}/cancel")
def cancel_booking(ticket_id: str):
    ticket = next((b for b in BOOKINGS if b["id"] == ticket_id), None)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if ticket["status"] == "Cancelled":
        return ticket

    bus = next((b for b in BUSES if b["id"] == ticket["busId"]), None)
    if bus:
        bus["sold"] = [s for s in bus["sold"] if s not in ticket["seats"]]
    ticket["status"] = "Cancelled"
    return ticket