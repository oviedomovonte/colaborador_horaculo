# Horáculo · Sección Colaborador (rol 4)

Archivos para `project/github/`, con la misma convención que `acceso.*`.

| Archivo | Qué es |
|---|---|
| `colaborador.html` | Tablero del rol Colaborador: Mi reloj, Mis solicitudes, Mi historial |
| `colaborador.css` | Estilos. Reusa los mismos tokens de `acceso.css` |
| `colaborador.js` | Toda la interacción. Estado en memoria, se reinicia al recargar |
| `acceso.js` | Tu archivo con 3 cambios marcados con `// CAMBIO` |

`img/isotipo.png` ya existe en tu repo; el CSS lo usa como máscara para teñir el isotipo con `currentColor`.

## Cambios en acceso.js

1. Al llenarse la barra, va a `colaborador.html?u=<correo>`. El correo viaja sólo para saludar por nombre y armar las iniciales del avatar. **No es autenticación.**
2. El botón deja de depender del evento `submit` del formulario. Dentro de un iframe en sandbox sin `allow-forms` ese evento nunca se dispara y el botón se queda muerto. Ahora escucha `click` y Enter.
3. La validación acepta cualquier correo con arroba y cualquier contraseña, para que la demo no estorbe.

## Probar

```bash
cd project/github
python3 -m http.server 8000
# abre http://localhost:8000/acceso.html
```

Ábrelo con un servidor, no con `file://`: el `mask` del isotipo y las fuentes de Google se comportan mejor.

También puedes entrar directo con `colaborador.html?u=ana.ruiz@empresa.mx`.

## Qué es de verdad y qué es de mentiras

Funciona: el reloj, la entrada/pausa/salida, el cálculo de días hábiles, la creación y cancelación de solicitudes, los filtros, la barra semanal y la fila de hoy en el historial.

Es de ejemplo: las 10 jornadas previas del historial, las 3 solicitudes iniciales, el saldo de 8 días de vacaciones y el supervisor "Luis Mendoza". Nada se guarda: no hay backend ni `localStorage`.
