// Quy tắc mã PIN giáo viên (dùng chung cho giao diện; máy chủ kiểm tra lại cùng quy tắc)
export const DEFAULT_PIN = '1234';
export const MIN_PIN_LENGTH = 6;
export const MAX_PIN_LENGTH = 20;

const WEAK = new Set(['123456', '1234567', '12345678', '654321', '000000', '111111', '123123', 'abcdef', 'password', 'matkhau']);

const isSequential = (s: string) => {
  if (s.length < 4) return false;
  let up = true;
  let down = true;
  for (let i = 1; i < s.length; i++) {
    const d = s.charCodeAt(i) - s.charCodeAt(i - 1);
    if (d !== 1) up = false;
    if (d !== -1) down = false;
  }
  return up || down;
};

// Trả về câu báo lỗi (tiếng Việt) hoặc null nếu PIN mới đủ mạnh
export function validateNewPin(newPin: string, currentPin?: string): string | null {
  if (newPin.length < MIN_PIN_LENGTH) return `Mã PIN mới phải có ít nhất ${MIN_PIN_LENGTH} ký tự`;
  if (newPin.length > MAX_PIN_LENGTH) return `Mã PIN mới tối đa ${MAX_PIN_LENGTH} ký tự`;
  if (currentPin && newPin === currentPin) return 'Mã PIN mới phải khác mã PIN hiện tại';
  if (newPin === DEFAULT_PIN || WEAK.has(newPin.toLowerCase())) return 'Mã PIN này quá dễ đoán, hãy chọn mã khác';
  if (/^(.)\1+$/.test(newPin)) return 'Không dùng mã PIN gồm toàn ký tự giống nhau';
  if (isSequential(newPin.toLowerCase())) return 'Không dùng dãy số/chữ liên tiếp (vd. 345678)';
  return null;
}

// Mức mạnh yếu để hiện thanh gợi ý: 0 (yếu) .. 3 (mạnh)
export function pinStrength(pin: string): 0 | 1 | 2 | 3 {
  if (validateNewPin(pin)) return 0;
  const kinds = [/[a-z]/i.test(pin), /\d/.test(pin), /[^a-z\d]/i.test(pin)].filter(Boolean).length;
  if (pin.length >= 10 && kinds >= 2) return 3;
  if (pin.length >= 8 || kinds >= 2) return 2;
  return 1;
}
