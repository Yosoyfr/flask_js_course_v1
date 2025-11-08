import {
    obtenerProductos,
    agregarProducto,
    eliminarProductoAPI,
    agregarComentario,
    obtenerComentarios,
} from "./api.js";
import { mostrarMensaje, limpiarFormularioProducto } from "./ui.js";

class ProductCard extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    connectedCallback() {
        this.render();
        this.loadComments();
    }

    get pid() {
        return this.getAttribute("id");
    }

    get nombre() {
        return this.getAttribute("nombre");
    }

    get precio() {
        return this.getAttribute("precio");
    }

    get imagen() {
        return this.getAttribute("imagen") || "";
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                .card {
                    border: 1px solid #e5e7eb;
                    padding: 10px;
                    margin: 6px 0;
                    border-radius: 8px;
                    display: grid;
                    grid-template-columns: auto 1fr auto;
                    gap: 10px;
                    align-items: center;
                }
                img {
                    width: 60px;
                    height: 60px;
                    object-fit: cover;
                    border-radius: 6px;
                    background: #f3f4f6;
                }
                .info {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                .precio {
                    font-weight: 600;
                    color: #16a34a;
                }
                button {
                    background: #dc2626;
                    color: white;
                    border: none;
                    padding: 6px 10px;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 0.8rem;
                }
                button:hover {
                    background: #b91c1c;
                }
                .comentarios {
                    grid-column: 1 / 4;
                    margin-top: 6px;
                    font-size: 0.8rem;
                    color: #374151;
                }
                .comentarios p {
                    margin: 2px 0;
                }
                .comentarios em {
                    color: #9ca3af;
                }
                .id {
                    font-size: 0.7rem;
                    color: #6b7280;
                }
            </style>
            <div class="card">
                <img src="${this.imagen}" alt="${this.nombre}">
                <div class="info">
                    <span><strong>${this.nombre}</strong></span>
                    <span class="precio">Q${this.precio}</span>
                    <span class="id">ID: ${this.pid}</span>
                </div>
                <button id="btnEliminar">Eliminar</button>
                <div class="comentarios" id="comentarios">Cargando comentarios...</div>
            </div>
        `;

        this.shadowRoot.querySelector("#btnEliminar").addEventListener("click", async () => {
            if (!confirm(`¿Eliminar producto "${this.nombre}"?`)) return;
            try {
                await eliminarProductoAPI(this.pid);
                mostrarMensaje("Producto eliminado");
                this.remove();
            } catch (e) {
                mostrarMensaje("Error al eliminar producto", "error");
            }
        });
    }

    async loadComments() {
        const container = this.shadowRoot.querySelector("#comentarios");
        try {
            const comentarios = await obtenerComentarios(this.pid);
            if (!comentarios.length) {
                container.innerHTML = "<em>Sin comentarios</em>";
                return;
            }
            container.innerHTML = comentarios
                .map((c) => `<p><strong>${c.usuario}:</strong> ${c.texto}</p>`)
                .join("");
        } catch (e) {
            container.innerHTML = "<em>Error al cargar comentarios</em>";
        }
    }
}

customElements.define("product-card", ProductCard);

async function cargarProductos() {
    const loader = document.getElementById("loader");
    const contenedor = document.getElementById("lista");
    if (!contenedor) return;

    loader.style.display = "block";
    contenedor.innerHTML = "";

    try {
        const productos = await obtenerProductos();
        loader.style.display = "none";

        if (!productos.length) {
            contenedor.innerHTML = "<p>No hay productos disponibles.</p>";
            return;
        }

        productos.forEach((p) => {
            const card = document.createElement("product-card");
            card.setAttribute("id", p.id);
            card.setAttribute("nombre", p.nombre);
            card.setAttribute("precio", p.precio);
            card.setAttribute("imagen", p.imagen || "");
            contenedor.appendChild(card);
        });
    } catch (e) {
        loader.style.display = "none";
        contenedor.innerHTML = `<p style="color:red;">${e.message}</p>`;
    }
}

function wireFormProducto() {
    const form = document.getElementById("form-producto");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const formData = new FormData(form);

        try {
            await agregarProducto(formData);
            mostrarMensaje("Producto agregado");
            limpiarFormularioProducto();
            cargarProductos();
        } catch (e) {
            mostrarMensaje("Error al agregar producto", "error");
        }
    });
}

function wireFormComentario() {
    const btn = document.getElementById("btnComentar");
    if (!btn) return;

    btn.addEventListener("click", async () => {
        const id = document.getElementById("idProducto").value;
        const usuario = document.getElementById("usuario").value;
        const texto = document.getElementById("texto").value;

        if (!id || !usuario || !texto) {
            mostrarMensaje("Completa todos los campos del comentario", "error");
            return;
        }

        try {
            await agregarComentario(id, { usuario, texto });
            mostrarMensaje("Comentario agregado");
            document.getElementById("texto").value = "";
            cargarProductos();
        } catch (e) {
            mostrarMensaje("Error al agregar comentario", "error");
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    wireFormProducto();
    wireFormComentario();
    cargarProductos();
});
