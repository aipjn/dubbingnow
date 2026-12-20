interface MixLayer {
  load: () => Promise<Blob>;
  offsetSeconds: number;
  gain: number;
}

// Decode one stem at a time. The dubbed track already includes the video offset.
export async function mixTracks(
  layers: MixLayer[],
  durationSeconds: number,
  signal: AbortSignal,
) {
  if (!(durationSeconds > 0 && durationSeconds <= 361))
    throw new Error("Invalid mix duration.");
  const sampleRate = 48000;
  const channelCount = 2;
  const length = Math.ceil(durationSeconds * sampleRate);

  const mix = [new Float32Array(length), new Float32Array(length)];
  const decoder = new OfflineAudioContext(channelCount, 1, sampleRate);
  for (const layer of layers) {
    signal.throwIfAborted();
    const offset = Math.round(layer.offsetSeconds * sampleRate);
    const blob = await layer.load();
    const audio = await decoder.decodeAudioData(await blob.arrayBuffer());
    signal.throwIfAborted();
    for (let channel = 0; channel < channelCount; channel++) {
      const source = audio.getChannelData(
        Math.min(channel, audio.numberOfChannels - 1),
      );
      const target = mix[channel];
      const usable = Math.min(source.length, length - offset);
      for (let frame = 0; frame < usable; frame++)
        target[offset + frame] += source[frame] * layer.gain;
    }
  }
  let peak = 1;
  for (const channel of mix)
    for (const sample of channel) peak = Math.max(peak, Math.abs(sample));

  const bytesPerFrame = channelCount * 2;
  const audioBytes = length * bytesPerFrame;
  const wave = new ArrayBuffer(44 + audioBytes);
  const header = new DataView(wave);
  header.setUint32(0, 0x52494646); // RIFF
  header.setUint32(4, 36 + audioBytes, true);
  header.setUint32(8, 0x57415645); // WAVE
  header.setUint32(12, 0x666d7420); // fmt
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, channelCount, true);
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate * bytesPerFrame, true);
  header.setUint16(32, bytesPerFrame, true);
  header.setUint16(34, 16, true);
  header.setUint32(36, 0x64617461); // data
  header.setUint32(40, audioBytes, true);
  const gain = 32767 / peak;
  for (let frame = 0; frame < length; frame++) {
    for (let channel = 0; channel < channelCount; channel++) {
      header.setInt16(
        44 + frame * bytesPerFrame + channel * 2,
        Math.round(mix[channel][frame] * gain),
        true,
      );
    }
  }
  const audio = new Blob([wave], { type: "audio/wav" });
  return audio;
}
