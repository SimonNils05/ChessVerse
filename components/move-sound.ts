let audioContext: AudioContext | null = null;

export function playChessMoveSound(volume: number) {
  if (typeof window === "undefined" || !Number.isFinite(volume) || volume <= 0) return;
  audioContext ??= new window.AudioContext();
  if (audioContext.state === "suspended") void audioContext.resume();

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 520;
  gain.gain.setValueAtTime((Math.min(volume, 100) / 100) * 0.12, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.09);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.09);
}

export function readSavedMoveVolume() {
  const savedVolume = window.localStorage.getItem("chessverse-volume");
  if (savedVolume === null) return 35;
  const volume = Number(savedVolume);
  return Number.isFinite(volume) && volume >= 0 && volume <= 100 ? volume : 35;
}