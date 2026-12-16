# Panel de BySen

    npm install
    npm run dev            # http://localhost:5173
    npm run build          # comprueba tipos y compila
    node pruebas/capturas.mjs   # con `npm run dev` en marcha: acciones y capturas (FPS=1 mide fluidez)


Datos de ejemplo en `src/datos/data.ts`. La simulación está en `src/datos/store.tsx` y se sustituye por el backend.
`src/marca/` tiene el logo y las letras copiados de la web de BySen.
La oficina (`src/pantallas/Oficina.tsx`) es la pantalla de inicio; en el móvil se ve por salas (`Salas.tsx`).
La pantalla de acceso es una maqueta: no comprueba usuario ni contraseña.
