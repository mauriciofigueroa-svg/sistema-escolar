// tests/negocio.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcrypt');

// Funciones de reglas de negocio extraídas de los controladores para validación unitaria
function validarNota(nota) {
  const valor = Number(nota);
  if (Number.isNaN(valor) || valor < 0 || valor > 100) {
    return { valida: false, mensaje: 'La nota debe estar entre 0 y 100.' };
  }
  const estado = valor >= 70 ? 'Aprobado' : 'Reprobado';
  return { valida: true, valor, estado };
}

function validarPago(monto) {
  const valor = Number(monto);
  if (Number.isNaN(valor) || valor <= 0) {
    return { valido: false, mensaje: 'El monto del pago debe ser mayor a 0.' };
  }
  return { valido: true, valor };
}

function validarCupoMatricula(matriculadosActuales, cupoMaximo, yaMatriculado) {
  if (yaMatriculado) {
    return { permitido: false, mensaje: 'El estudiante ya está matriculado en este período.' };
  }
  if (matriculadosActuales >= cupoMaximo) {
    return { permitido: false, mensaje: 'No hay cupos disponibles en este grado.' };
  }
  return { permitido: true };
}

describe('Pruebas Unitarias - Lógica de Negocio Sistema Escolar (Sprint 7)', () => {
  
  it('PU-01: Debe validar rango de calificaciones (0-100) y determinar estado Aprobado/Reprobado', () => {
    const aprobada = validarNota(85);
    assert.equal(aprobada.valida, true);
    assert.equal(aprobada.estado, 'Aprobado');

    const reprobada = validarNota(65);
    assert.equal(reprobada.valida, true);
    assert.equal(reprobada.estado, 'Reprobado');

    const fueraRango = validarNota(105);
    assert.equal(fueraRango.valida, false);
  });

  it('PU-02: Debe rechazar pagos con monto cero o negativo y aceptar montos válidos', () => {
    assert.equal(validarPago(0).valido, false);
    assert.equal(validarPago(-150).valido, false);
    assert.equal(validarPago(1200).valido, true);
  });

  it('PU-03: Debe impedir matrículas duplicadas o cuando el grado alcanza su cupo máximo', () => {
    const duplicada = validarCupoMatricula(15, 30, true);
    assert.equal(duplicada.permitido, false);

    const sinCupo = validarCupoMatricula(30, 30, false);
    assert.equal(sinCupo.permitido, false);

    const valida = validarCupoMatricula(20, 30, false);
    assert.equal(valida.permitido, true);
  });

  it('PU-04: Debe encriptar y verificar contraseñas correctamente con bcrypt', async () => {
    const hash = await bcrypt.hash('123456', 10);
    assert.notEqual(hash, '123456');
    const coincide = await bcrypt.compare('123456', hash);
    assert.equal(coincide, true);
  });
});