/**
 * Añade etiquetas accesibles a las celdas para presentar tablas como tarjetas
 * en pantallas pequeñas. No altera el árbol React ni los handlers de las filas.
 */
const actualizarEtiquetas = (tabla) => {
  const encabezados = Array.from(tabla.querySelectorAll("thead th"))
    .map((th) => th.textContent.trim().replace(/\\s+/g, " "));
  tabla.querySelectorAll("tbody tr").forEach((fila) => {
    Array.from(fila.children).forEach((celda, indice) => {
      if (celda.tagName !== "TD" || celda.hasAttribute("colspan")) return;
      const etiqueta = encabezados[indice];
      if (etiqueta && celda.dataset.mobileLabel !== etiqueta) {
        celda.dataset.mobileLabel = etiqueta;
      }
    });
  });
};

const actualizarTablas = (raiz = document) => {
  raiz.querySelectorAll?.("table").forEach(actualizarEtiquetas);
};

actualizarTablas();
const observadorTablas = new MutationObserver((cambios) => {
  cambios.forEach((cambio) => {
    cambio.addedNodes.forEach((nodo) => {
      if (nodo.nodeType !== Node.ELEMENT_NODE) return;
      if (nodo.matches?.("table")) actualizarEtiquetas(nodo);
      actualizarTablas(nodo);
    });
    if (cambio.type === "childList" && cambio.target.closest?.("table")) {
      actualizarEtiquetas(cambio.target.closest("table"));
    }
  });
});
observadorTablas.observe(document.getElementById("root"), {
  childList: true,
  subtree: true,
});
