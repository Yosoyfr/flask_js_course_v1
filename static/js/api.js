export async function obtenerProductos() {
    const res = await fetch('/productos');
    if (!res.ok) throw new Error('Error al obtener productos');
    return await res.json();
}

export async function agregarProducto(formData) {
    const res = await fetch('/productos', {
        method: 'POST',
        body: formData
    });
    return await res.json();
}

export async function eliminarProductoAPI(id) {
    const res = await fetch(`/productos/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error al eliminar producto');
    return await res.json();
}

export async function obtenerComentarios(id) {
    const res = await fetch(`/productos/${id}/comentarios`);
    if (!res.ok) throw new Error('Error al obtener comentarios');
    return await res.json();
}

export async function agregarComentario(id, data) {
    const res = await fetch(`/productos/${id}/comentarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Error al agregar comentario');
    return await res.json();
}
