(() => {
  const caja = document.getElementById("agenda");
  const el = (tag, clase, texto) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    return e;
  };
  // Los eventos de todo el día vienen como AAAA-MM-DD; el día final es exclusivo
  const fecha = (p, esFin) => {
    if (p.dateTime) return new Date(p.dateTime);
    const [a, m, d] = p.date.split("-").map(Number);
    return new Date(a, m - 1, esFin ? d - 1 : d);
  };
  const mes = (f, o) => f.toLocaleDateString("es-MX", o).replace(".", "").toUpperCase();

  function pintar(eventos) {
    caja.textContent = "";
    if (!eventos.length) return caja.append(el("p", "agenda-aviso", "Por ahora no hay eventos próximos."));
    let grupo = "";
    eventos.forEach((ev) => {
      const ini = fecha(ev.start), fin = fecha(ev.end, true);
      const titulo = mes(ini, { month: "long", year: "numeric" }).replace(" DE ", " ");
      if (titulo !== grupo) caja.append(el("h2", "agenda-mes", (grupo = titulo)));
      const mismoMes = ini.getMonth() === fin.getMonth();
      const mismoDia = ini.toDateString() === fin.toDateString();
      const dias = mismoDia ? `${ini.getDate()}` : `${ini.getDate()}–${fin.getDate()}`;
      const meses = mes(ini, { month: "short" }) + (mismoMes ? "" : "–" + mes(fin, { month: "short" }));
      const fila = el("article", "agenda-evento");
      const bloque = el("div", "agenda-fecha");
      bloque.append(el("strong", "", dias), el("span", "", meses));
      const info = el("div", "agenda-info");
      info.append(el("h3", "", ev.summary || "Evento"));
      if (ev.location) info.append(el("p", "", "📍 " + ev.location));
      fila.append(bloque, info);
      caja.append(fila);
    });
  }

  // eventos.json se genera automáticamente desde Google Calendar (ver .github/workflows)
  fetch("eventos.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((lista) => {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      pintar(lista.filter((ev) => fecha(ev.end, true) >= hoy));
    })
    .catch(() => {
      caja.textContent = "";
      caja.append(el("p", "agenda-aviso", "No se pudo cargar el calendario. Intenta de nuevo más tarde."));
    });
})();
