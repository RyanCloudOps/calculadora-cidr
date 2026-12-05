// Calculadora CIDR: dada una red tipo "10.0.1.0/24" devuelve sus datos.
// Sin dependencias. Se usa en la web (src/index.html) y en los tests (test/).

export function ipANumero(ip) {
  const partes = String(ip).split('.').map(Number);
  const valida =
    partes.length === 4 &&
    partes.every((p) => Number.isInteger(p) && p >= 0 && p <= 255);
  if (!valida) throw new Error(`IP no válida: ${ip}`);
  return ((partes[0] << 24) | (partes[1] << 16) | (partes[2] << 8) | partes[3]) >>> 0;
}

export function numeroAIp(n) {
  return [24, 16, 8, 0].map((desplazamiento) => (n >>> desplazamiento) & 255).join('.');
}

export function calcularCidr(cidr) {
  const [ip, prefijoTexto] = String(cidr).trim().split('/');
  const prefijo = Number(prefijoTexto);
  if (prefijoTexto === undefined || !Number.isInteger(prefijo) || prefijo < 0 || prefijo > 32) {
    throw new Error(`Prefijo no válido en: ${cidr}`);
  }

  const mascara = prefijo === 0 ? 0 : (0xffffffff << (32 - prefijo)) >>> 0;
  const red = (ipANumero(ip) & mascara) >>> 0;
  const broadcast = (red | ~mascara) >>> 0;
  const total = 2 ** (32 - prefijo);

  // /31 y /32 son casos especiales: no reservan red ni broadcast.
  const especial = prefijo >= 31;

  return {
    red: `${numeroAIp(red)}/${prefijo}`,
    mascara: numeroAIp(mascara),
    broadcast: numeroAIp(broadcast),
    primeraUsable: numeroAIp(especial ? red : red + 1),
    ultimaUsable: numeroAIp(especial ? broadcast : broadcast - 1),
    totalIps: total,
    hostsUsables: especial ? total : total - 2,
    // Azure (y AWS) reservan 5 IPs en cada subred. La subred más pequeña de Azure es /29.
    hostsAzure: prefijo <= 29 ? total - 5 : null,
  };
}
