/**
 * Minimal EMVCo / Bakong KHQR TLV & CRC-16/CCITT-FALSE helpers.
 */

export function tlv(tag, value) {
  if (value === undefined || value === null || value === '') return '';
  const str = String(value);
  const byteLen = new TextEncoder().encode(str).length;
  return `${tag}${String(byteLen).padStart(2, '0')}${str}`;
}

export function computeCRC16(payloadWith6304) {
  let crc = 0xffff;
  const bytes = new TextEncoder().encode(payloadWith6304);
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function parseTopLevelTLV(raw) {
  const entries = [];
  let idx = 0;
  while (idx + 4 <= raw.length) {
    const tag = raw.slice(idx, idx + 2);
    const len = parseInt(raw.slice(idx + 2, idx + 4), 10);
    if (Number.isNaN(len) || idx + 4 + len > raw.length) break;
    const value = raw.slice(idx + 4, idx + 4 + len);
    entries.push({ tag, value });
    idx += 4 + len;
  }
  return entries;
}

export function buildKHQRPayload({
  basePayload = '',
  bakongId = 'sokhorn_leat@aba',
  accountName = 'LEAT SOKHORN',
  city = 'Siem Reap',
  currency = 'USD',
  amount = 0
}) {
  const numericAmount = Number(amount);
  const hasAmount = !Number.isNaN(numericAmount) && numericAmount > 0;
  const currencyCode = currency === 'KHR' ? '116' : '840';
  const formattedAmount = hasAmount
    ? currency === 'KHR'
      ? String(Math.round(numericAmount))
      : numericAmount.toFixed(2)
    : '';

  // If the owner pasted their real static KHQR string, inject dynamic currency/amount & re-sign CRC
  if (basePayload && basePayload.trim().startsWith('0002')) {
    const entries = parseTopLevelTLV(basePayload.trim()).filter(
      (item) => item.tag !== '63' && item.tag !== '54'
    );
    const updated = [];
    let insertedAmount = false;

    for (const item of entries) {
      if (item.tag === '01') {
        updated.push(tlv('01', hasAmount ? '12' : '11'));
      } else if (item.tag === '53') {
        updated.push(tlv('53', currencyCode));
        if (hasAmount) {
          updated.push(tlv('54', formattedAmount));
          insertedAmount = true;
        }
      } else {
        updated.push(tlv(item.tag, item.value));
      }
    }

    if (hasAmount && !insertedAmount) {
      updated.push(tlv('54', formattedAmount));
    }

    const body = updated.join('');
    const crc = computeCRC16(`${body}6304`);
    return { payload: `${body}6304${crc}`, crc, isDemo: false };
  }

  // Otherwise build a standard preview EMVCo KHQR string from profile/aba config
  const merchantInfo = tlv('00', bakongId);
  const body = [
    tlv('00', '01'),
    tlv('01', hasAmount ? '12' : '11'),
    tlv('29', merchantInfo),
    tlv('52', '5999'),
    tlv('53', currencyCode),
    hasAmount ? tlv('54', formattedAmount) : '',
    tlv('58', 'KH'),
    tlv('59', (accountName || 'LEAT SOKHORN').slice(0, 25)),
    tlv('60', (city || 'Siem Reap').slice(0, 15))
  ].join('');

  const crc = computeCRC16(`${body}6304`);
  return { payload: `${body}6304${crc}`, crc, isDemo: true };
}
