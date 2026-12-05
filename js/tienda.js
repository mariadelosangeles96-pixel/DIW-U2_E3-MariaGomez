// Tostadero Alcor · lógica mínima de la tienda (agencia anterior)
var carrito = {};

function precioTexto(n) { return n.toFixed(2).replace('.', ',') + ' €'; }

function pintarCarrito() {
  var ul = document.getElementById('lineas-carrito');
  var total = 0;
  ul.innerHTML = '';
  Object.keys(carrito).forEach(function (id) {
    var l = carrito[id];
    total += l.precio * l.cantidad;
    var li = document.createElement('li');
    li.innerHTML = '<span class="cantidad">' +
      '<button type="button" data-id="' + id + '" data-d="-1" aria-label="Reducir cantidad de ' + l.nombre + '">−</button> ' +
      l.cantidad +
      ' <button type="button" data-id="' + id + '" data-d="1" aria-label="Aumentar cantidad de ' + l.nombre + '">+</button>' +
      '</span> ' + l.nombre + ' · ' + precioTexto(l.precio * l.cantidad);
    ul.appendChild(li);
  });
  document.getElementById('total').textContent = precioTexto(total);
}

function avisar(texto) {
  var a = document.getElementById('aviso');
  var t = document.getElementById('aviso-texto');
  var btn = document.getElementById('cerrar-aviso');
  t.textContent = texto;
  a.classList.add('visible');
  btn.hidden = false;
}

function cerrarAviso() {
  var a = document.getElementById('aviso');
  document.getElementById('aviso-texto').textContent = '';
  a.classList.remove('visible');
  document.getElementById('cerrar-aviso').hidden = true;
}

document.getElementById('cerrar-aviso').addEventListener('click', cerrarAviso);

document.querySelectorAll('.anadir').forEach(function (b) {
  b.addEventListener('click', function () {
    var p = b.closest('.producto');
    var id = p.dataset.id;
    if (!carrito[id]) carrito[id] = { nombre: p.dataset.nombre, precio: parseFloat(p.dataset.precio), cantidad: 0 };
    carrito[id].cantidad++;
    pintarCarrito();
    document.getElementById('error-pedido').textContent = '';
    avisar('Añadido al carrito: ' + p.dataset.nombre + ' (' + carrito[id].cantidad + ')');
  });
});

document.getElementById('lineas-carrito').addEventListener('click', function (e) {
  if (e.target.tagName !== 'BUTTON') return;
  var id = e.target.dataset.id;
  carrito[id].cantidad += parseInt(e.target.dataset.d, 10);
  if (carrito[id].cantidad <= 0) delete carrito[id];
  pintarCarrito();
});

document.querySelectorAll('.filtro').forEach(function (f) {
  f.addEventListener('click', function () {
    document.querySelectorAll('.filtro').forEach(function (x) {
      x.classList.remove('activo');
      x.setAttribute('aria-pressed', 'false');
    });
    f.classList.add('activo');
    f.setAttribute('aria-pressed', 'true');
    var t = f.textContent;
    document.querySelectorAll('.producto').forEach(function (p) {
      var txt = p.querySelector('.secundario').textContent;
      var ver = t === 'Todo' ||
        (t === 'Café en grano' && txt.indexOf('Grano') >= 0) ||
        (t === 'Café molido' && txt.indexOf('Molido') >= 0) ||
        (t === 'Accesorios' && txt.indexOf('Accesorio') >= 0);
      p.style.display = ver ? '' : 'none';
    });
  });
});

function marcarError(campo, idError, mensaje) {
  var elError = document.getElementById(idError);
  if (mensaje) {
    campo.classList.add('error');
    campo.setAttribute('aria-invalid', 'true');
    elError.textContent = 'Error: ' + mensaje;
    return false;
  }
  campo.classList.remove('error');
  campo.removeAttribute('aria-invalid');
  elError.textContent = '';
  return true;
}

document.getElementById('form-registro').addEventListener('submit', function (e) {
  e.preventDefault();
  var email = document.getElementById('email');
  var cp = document.getElementById('cp');
  var privacidad = document.getElementById('privacidad');
  var errorPedido = document.getElementById('error-pedido');
  errorPedido.textContent = '';

  var okEmail = marcarError(
    email,
    'error-email',
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'introduce un correo electrónico válido (ejemplo: nombre@dominio.es).'
  );
  var okCp = marcarError(
    cp,
    'error-cp',
    /^\d{5}$/.test(cp.value.trim()) ? '' : 'introduce un código postal de 5 dígitos (ejemplo: 13001).'
  );
  var okPrivacidad = marcarError(
    privacidad,
    'error-privacidad',
    privacidad.checked ? '' : 'debes marcar la casilla para aceptar la política de privacidad.'
  );

  var primero = !okEmail ? email : (!okCp ? cp : (!okPrivacidad ? privacidad : null));
  if (primero) {
    primero.focus();
    return;
  }
  if (Object.keys(carrito).length === 0) {
    errorPedido.textContent = 'Error: añade al menos un producto al carrito antes de confirmar el pedido.';
    return;
  }
  avisar('Pedido confirmado. Gracias.');
});
