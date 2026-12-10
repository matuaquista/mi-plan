# Mi Plan

App web instalable (PWA) para seguir un plan de comidas y gimnasio desde el celular.

- **Hoy:** las comidas del día con recetas fáciles y porciones ajustadas a cada persona (días con desayuno o de ayuno), y qué rutina toca.
- **Recetas:** más de 20 recetas con pasos simples. Se pueden ver para dos personas a la vez, con el total a cocinar.
- **Entreno:** rutinas A a F según los días por semana, con los kilos de la vez anterior.
- **Progreso:** peso y cintura, con gráfico de promedio semanal.

Los datos se guardan solo en el teléfono (localStorage). Desde el menú de personas se puede descargar y restaurar una copia.

No necesita instalación ni compilación: son archivos estáticos (HTML, CSS y JS) servidos con GitHub Pages.

## Instalar en el teléfono

- **iPhone:** abrir el link en Safari → botón Compartir → "Agregar a pantalla de inicio".
- **Android:** abrir el link en Chrome → menú ⋮ → "Instalar app" o "Agregar a pantalla principal".

## Editar recetas o rutinas

Todo está en `data.js`. Cada receta lista ingredientes en gramos para una porción de referencia y la app las escala a las calorías de cada persona.

> Orientación general: no reemplaza a un médico ni a un nutricionista matriculado.
