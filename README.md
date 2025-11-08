# Proyecto base – Flask + JavaScript

App de ejemplo para el curso **Python con JavaScript: Desarrollo y Despliegue**.

## Funcionalidades

- CRUD de productos (JSON como base de datos).
- Subida de imágenes por producto.
- Sistema de comentarios por producto.
- Frontend en JavaScript con Web Components.
- Estilos simples en CSS.
- Listo para desplegar en Render / Railway.

## Ejecución local

```bash
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux / macOS

pip install -r requirements.txt
python app.py
```

Abrir: http://127.0.0.1:5000

## Despliegue (Render / Railway)

1. Sube este código a un repositorio en GitHub.
2. En Render / Railway crea un nuevo servicio desde ese repo.
3. Usa como comando de build:

```bash
pip install -r requirements.txt
```

4. Usa como comando de inicio:

```bash
gunicorn app:app
```

5. Espera a que termine el deploy y abre la URL pública que te da la plataforma.
