// --- DATOS ---
const productos = [
    ["0001", 3500, "Sistema Web Personalizado"], ["0002", 500, "Computador Core I7"],
    ["0003", 200, "Monitor LG 20 pulgadas"], ["0004", 300, "Telefono Celular Samsung"],
    ["0005", 200, "Camara profesional Web."], ["0006", 150, "Servicio de Mantenimiento Anual"],
    ["0007", 100, "Servicio de Hosting Web (1 año)"], ["0008", 250, "Licencia Software Antivirus (1 año)"],
    ["0009", 400, "Impresora Multifuncional HP"], ["0010", 120, "Router Inalámbrico TP-Link"]
];

// --- ESTADO ---
let facturaDetalles = JSON.parse(localStorage.getItem('factura')) || [];

// --- REFERENCIAS ---
const selectProducto = document.getElementById('id-select-producto');
const txtCantidad = document.getElementById('id-txt-cantidad');
const txtPrecio = document.getElementById('id-txt-precio');
const txtTotal = document.getElementById('id-txt-total');
const btnAgregar = document.getElementById('id-btn-agregar');
const tablaDetalle = document.querySelector('#id-table-detalle tbody');
const txtSubtotal = document.getElementById('id-txt-subtotal');
const txtIva = document.getElementById('id-txt-iva');
const txtTotalPagar = document.getElementById('id-txt-total-pagar');
const inputBusqueda = document.getElementById('id-input-busqueda');
const divEstadisticas = document.getElementById('resumen-estadistico');

// --- INICIALIZACIÓN ---
document.addEventListener('DOMContentLoaded', () => {
    cargarProductos(productos);
    dibujarTabla();
});

// 1. CARGAR PRODUCTOS (Redibuja el select)
function cargarProductos(lista) {
    selectProducto.innerHTML = '<option value="">--Seleccione--</option>';
    for (let i = 0; i < lista.length; i++) {
        let opt = document.createElement('option');
        opt.value = lista[i][1];
        opt.dataset.codigo = lista[i][0];
        opt.textContent = lista[i][2];
        selectProducto.appendChild(opt);
    }
}

// 2. BUSCADOR (Filtra en tiempo real)
inputBusqueda.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtrados = [];
    for (let i = 0; i < productos.length; i++) {
        if (productos[i][2].toLowerCase().includes(term) || productos[i][0].includes(term)) {
            filtrados.push(productos[i]);
        }
    }
    cargarProductos(filtrados);
});

// 3. ORDENAMIENTO (Expuesto globalmente con window)
window.ordenarTabla = function(tipo) {
    let lista = [...productos]; // Copia para no modificar el original
    if (tipo === 'az') lista.sort((a, b) => a[2].localeCompare(b[2]));
    if (tipo === 'precio_asc') lista.sort((a, b) => a[1] - b[1]);
    if (tipo === 'precio_desc') lista.sort((a, b) => b[1] - a[1]);
    cargarProductos(lista);
};

// 4. LÓGICA DE CÁLCULO
txtCantidad.addEventListener('input', () => {
    const precio = parseFloat(selectProducto.value) || 0;
    const cantidad = parseFloat(txtCantidad.value) || 0;
    txtTotal.value = (cantidad * precio).toFixed(2);
});

selectProducto.addEventListener('change', () => {
    const precio = parseFloat(selectProducto.value) || 0;
    txtPrecio.value = precio.toFixed(2);
    txtTotal.value = (parseFloat(txtCantidad.value) * precio || 0).toFixed(2);
});

// 5. AGREGAR A FACTURA (Con RETURN)
btnAgregar.addEventListener('click', () => {
    const idx = selectProducto.selectedIndex;
    if (idx === 0) return alert("Seleccione un producto");
    
    const cod = selectProducto.options[idx].dataset.codigo;
    const desc = selectProducto.options[idx].textContent;
    const cant = parseFloat(txtCantidad.value);
    const precio = parseFloat(selectProducto.value);

    if (isNaN(cant) || cant <= 0) return alert("Ingrese cantidad válida");

    for (let i = 0; i < facturaDetalles.length; i++) {
        if (facturaDetalles[i][0] == cod) {
            facturaDetalles[i][2] += cant;
            facturaDetalles[i][4] = facturaDetalles[i][2] * precio;
            dibujarTabla();
            limpiarFormulario();
            return;
        }
    }

    facturaDetalles.push([cod, desc, cant, precio, cant * precio]);
    dibujarTabla();
    limpiarFormulario();
});

// 6. DIBUJAR TABLA Y ESTADÍSTICAS
function dibujarTabla() {
    tablaDetalle.innerHTML = '';
    let subtotal = 0;
    let mayorPrecio = 0;
    let totalItems = 0;

    for (let i = 0; i < facturaDetalles.length; i++) {
        let item = facturaDetalles[i];
        tablaDetalle.innerHTML += `<tr>
            <td>${item[0]}</td><td>${item[1]}</td><td>$${item[3].toFixed(2)}</td>
            <td>${item[2]}</td><td>$${item[4].toFixed(2)}</td>
            <td class="no-print"><button class="btn-remove" onclick="eliminarProducto(${i})">X</button></td>
        </tr>`;
        subtotal += item[4];
        totalItems += item[2];
        if (item[3] > mayorPrecio) mayorPrecio = item[3];
    }

    txtSubtotal.textContent = "$" + subtotal.toFixed(2);
    txtIva.textContent = "$" + (subtotal * 0.15).toFixed(2);
    txtTotalPagar.textContent = "$" + (subtotal * 1.15).toFixed(2);
    divEstadisticas.textContent = `Producto más caro: $${mayorPrecio} | Ítems totales: ${totalItems}`;

    localStorage.setItem('factura', JSON.stringify(facturaDetalles));
}

// 7. AUXILIARES (Expuestas globalmente)
window.eliminarProducto = function(i) {
    facturaDetalles.splice(i, 1);
    dibujarTabla();
};

window.nuevaFactura = function() {
    if(confirm("¿Seguro que deseas limpiar la factura?")) {
        facturaDetalles = [];
        dibujarTabla();
    }
};

function limpiarFormulario() {
    selectProducto.value = "";
    txtCantidad.value = "1";
    txtPrecio.value = "$0.00";
    txtTotal.value = "$0.00";
}