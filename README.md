# AyniRelief · Prototipo funcional

Logística y donaciones para emergencias en Arequipa.
Curso: Análisis y Diseño de Software · Universidad Continental.
Equipo: Leyna Joneth Llacho Cárdenas y Miguel Isac Cutipa Hancco.

## Qué hay en este repositorio

| Archivo | Qué es |
|---|---|
| `index.html` | App móvil (Donante, Voluntario y Encargado de acopio) |
| `admin.html` | Panel web del Administrador |
| `presentacion.html` | Presentación de la exposición con demos en vivo |
| `vercel.json` | Configuración para publicar en Vercel |

Es HTML, CSS y JavaScript puro: no necesita instalar nada ni compilar.

## Abrirlo en tu computadora

Doble clic en `index.html`, `admin.html` o `presentacion.html`.

Si quieres las direcciones cortas (`/admin`, `/presentacion`), levanta un servidor local en la carpeta:

```bash
npx serve .
# o bien
python3 -m http.server 8000
```

## Subirlo a GitHub

Opción A, desde la terminal:

```bash
git init
git add .
git commit -m "AyniRelief: prototipo funcional"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/aynirelief.git
git push -u origin main
```

Opción B, sin terminal: crea el repositorio en github.com y usa "Add file → Upload files" para arrastrar los archivos.

## Publicarlo en Vercel

1. Entra a vercel.com con tu cuenta de GitHub.
2. Pulsa "Add New… → Project" e importa el repositorio `aynirelief`.
3. En "Framework Preset" elige **Other**. Deja vacíos el comando de build y la carpeta de salida.
4. Pulsa **Deploy**.

Tendrás tres direcciones:

- `https://TU-PROYECTO.vercel.app/` → app móvil
- `https://TU-PROYECTO.vercel.app/admin` → panel del Administrador
- `https://TU-PROYECTO.vercel.app/presentacion` → presentación

Cada vez que hagas `git push`, Vercel publica la nueva versión sola.

## Cuentas de prueba

En el inicio de sesión, toca Donante, Voluntario o Encargado para llenar los datos. Contraseña: `Ayni2026!`.
Al ingresar empieza el tutorial guiado de ese rol (se puede saltar).
Panel web: los datos ya vienen llenos; cualquier código 2FA de 6 dígitos funciona.

## Atajos de la presentación

`→` / `Espacio` siguiente · `←` anterior · `R` repetir demo · `N` guion · `F` pantalla completa · `P` vista de presentador.
