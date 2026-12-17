// Web Audio API synthesizer — zero external mp3 dependencies

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  startOffsetSec = 0,
  volume = 0.22
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

/** Tiếng Bíp cao (xanh): Điểm danh đúng giờ thành công */
export function playOnTimeBeep() {
  playTone(880, 110, 'sine', 0, 0.24);
  playTone(1318.5, 180, 'sine', 0.1, 0.24);
}

/** Tiếng Bíp trầm (vàng): Đi trễ */
export function playLateBeep() {
  playTone(440, 160, 'triangle', 0, 0.25);
  playTone(349.23, 240, 'triangle', 0.17, 0.25);
}

/** Tiếng cảnh báo (cam): Đã điểm danh trước đó (chống quét trùng) */
export function playDuplicateBeep() {
  playTone(520, 90, 'square', 0, 0.14);
  playTone(520, 90, 'square', 0.13, 0.14);
}

/** Tiếng lỗi (đỏ): Không nhận diện được học sinh */
export function playErrorBeep() {
  playTone(220, 260, 'sawtooth', 0, 0.14);
}

/** Tiếng chạm nhẹ khi bật/tắt ô tủ điện thoại */
export function playLockerToggleBeep(stored: boolean) {
  if (stored) {
    playTone(740, 80, 'sine', 0, 0.14);
  } else {
    playTone(420, 80, 'sine', 0, 0.12);
  }
}
