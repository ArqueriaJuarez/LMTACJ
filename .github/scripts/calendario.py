"""Copia los eventos públicos de Google Calendar a eventos.json."""
import datetime as dt
import json
import os
import sys
import urllib.request
from zoneinfo import ZoneInfo

import icalendar
import recurring_ical_events

URL = os.environ.get("ICS_URL", "https://calendar.google.com/calendar/ical/arqueriajuarez%40gmail.com/public/basic.ics")

with urllib.request.urlopen(URL, timeout=30) as r:
    cal = icalendar.Calendar.from_ical(r.read())

zona = ZoneInfo("America/Ciudad_Juarez")
hoy = dt.datetime.now(zona).date()


def parte(valor):
    if isinstance(valor, dt.datetime):
        return {"dateTime": valor.astimezone(zona).isoformat()}
    return {"date": valor.isoformat()}


eventos = []
for ev in recurring_ical_events.of(cal).between(hoy, hoy + dt.timedelta(days=730)):
    titulo = str(ev.get("SUMMARY", "")).strip()
    # Los eventos marcados como privados no se publican
    if str(ev.get("CLASS", "")).upper() in ("PRIVATE", "CONFIDENTIAL") or titulo in ("", "Busy", "Ocupado"):
        continue
    if str(ev.get("STATUS", "")).upper() == "CANCELLED":
        continue
    inicio = ev.decoded("DTSTART")
    fin = ev.decoded("DTEND") if "DTEND" in ev else inicio
    eventos.append({"summary": titulo, "location": str(ev.get("LOCATION", "")), "start": parte(inicio), "end": parte(fin)})

eventos.sort(key=lambda e: (e["start"].get("date") or e["start"]["dateTime"], e["summary"]))
with open("eventos.json", "w", encoding="utf-8") as f:
    json.dump(eventos, f, ensure_ascii=False, indent=2)
    f.write("\n")
print(f"{len(eventos)} eventos", file=sys.stderr)
