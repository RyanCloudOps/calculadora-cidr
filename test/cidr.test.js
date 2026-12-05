// Tests con el runner que trae Node (node --test). No hace falta instalar nada.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularCidr, ipANumero, numeroAIp } from '../src/cidr.js';

test('una /24 tiene 256 IPs, 254 usables y 251 en Azure', () => {
  const r = calcularCidr('192.168.1.0/24');
  assert.equal(r.red, '192.168.1.0/24');
  assert.equal(r.mascara, '255.255.255.0');
  assert.equal(r.broadcast, '192.168.1.255');
  assert.equal(r.primeraUsable, '192.168.1.1');
  assert.equal(r.ultimaUsable, '192.168.1.254');
  assert.equal(r.totalIps, 256);
  assert.equal(r.hostsUsables, 253);
  assert.equal(r.hostsAzure, 251);
});

test('calcula la red aunque la IP no sea la primera', () => {
  const r = calcularCidr('10.0.5.77/16');
  assert.equal(r.red, '10.0.0.0/16');
  assert.equal(r.broadcast, '10.0.255.255');
  assert.equal(r.totalIps, 65536);
});

test('una /30 deja 2 hosts y no sirve como subred de Azure', () => {
  const r = calcularCidr('172.16.0.4/30');
  assert.equal(r.hostsUsables, 2);
  assert.equal(r.hostsAzure, null);
});

test('una /32 es una sola IP', () => {
  const r = calcularCidr('8.8.8.8/32');
  assert.equal(r.totalIps, 1);
  assert.equal(r.primeraUsable, '8.8.8.8');
});

test('rechaza entradas no válidas', () => {
  assert.throws(() => calcularCidr('300.1.1.1/24'));
  assert.throws(() => calcularCidr('10.0.0.0/33'));
  assert.throws(() => calcularCidr('10.0.0.0'));
  assert.throws(() => calcularCidr('hola'));
});

test('convierte IP a número y vuelta', () => {
  assert.equal(numeroAIp(ipANumero('10.20.30.40')), '10.20.30.40');
});
