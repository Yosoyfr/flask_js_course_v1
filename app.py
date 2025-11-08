import os
import json
from functools import lru_cache
from flask import Flask, request, jsonify, render_template
from werkzeug.utils import secure_filename

app = Flask(__name__)
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data.json")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def load_data():
    if not os.path.exists(DATA_FILE):
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump({"productos": []}, f, indent=4, ensure_ascii=False)
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_data(data):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/productos", methods=["GET"])
def obtener_productos():
    data = load_data()
    return jsonify(data.get("productos", []))


@app.route("/productos", methods=["POST"])
def agregar_producto():
    # Soporta JSON o multipart/form-data con imagen
    if request.content_type and request.content_type.startswith("application/json"):
        body = request.get_json() or {}
        nombre = body.get("nombre")
        precio = body.get("precio")
        imagen_url = body.get("imagen", "")
    else:
        nombre = request.form.get("nombre")
        precio = request.form.get("precio")
        imagen_file = request.files.get("imagen")
        imagen_url = ""
        if imagen_file and imagen_file.filename:
            filename = secure_filename(imagen_file.filename)
            dest = os.path.join(app.config["UPLOAD_FOLDER"], filename)
            imagen_file.save(dest)
            imagen_url = f"/static/uploads/{filename}"

    if not nombre or precio in (None, ""):
        return jsonify({"error": "Faltan datos (nombre, precio)"}), 400

    try:
        precio = float(precio)
    except (TypeError, ValueError):
        return jsonify({"error": "Precio inválido"}), 400

    data = load_data()
    productos = data.setdefault("productos", [])
    new_id = (max((p.get("id", 0) for p in productos), default=0) or 0) + 1

    nuevo = {
        "id": new_id,
        "nombre": nombre,
        "precio": precio,
        "imagen": imagen_url,
        "comentarios": []
    }
    productos.append(nuevo)
    save_data(data)

    return jsonify({"mensaje": "Producto agregado", "producto": nuevo}), 201


@app.route("/productos/<int:pid>", methods=["DELETE"])
def eliminar_producto(pid):
    data = load_data()
    productos = data.get("productos", [])
    nuevos = [p for p in productos if p.get("id") != pid]
    if len(nuevos) == len(productos):
        return jsonify({"error": "Producto no encontrado"}), 404
    data["productos"] = nuevos
    save_data(data)
    return jsonify({"mensaje": f"Producto {pid} eliminado"})


@app.route("/productos/<int:pid>/comentarios", methods=["GET"])
def obtener_comentarios(pid):
    data = load_data()
    producto = next((p for p in data.get("productos", []) if p.get("id") == pid), None)
    if not producto:
        return jsonify({"error": "Producto no encontrado"}), 404
    return jsonify(producto.get("comentarios", []))


@app.route("/productos/<int:pid>/comentarios", methods=["POST"])
def agregar_comentario(pid):
    body = request.get_json() or {}
    usuario = body.get("usuario")
    texto = body.get("texto")

    if not usuario or not texto:
        return jsonify({"error": "Datos incompletos (usuario, texto)"}), 400

    data = load_data()
    for p in data.get("productos", []):
        if p.get("id") == pid:
            comentarios = p.setdefault("comentarios", [])
            comentarios.append({"usuario": usuario, "texto": texto})
            save_data(data)
            return jsonify({"mensaje": "Comentario agregado"}), 201

    return jsonify({"error": "Producto no encontrado"}), 404


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
