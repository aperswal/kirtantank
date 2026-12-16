export class RoomAudio {
  private context: AudioContext | null = null;
  private voices: AudioScheduledSourceNode[] = [];
  private wanted = false;
  async start() {
    this.wanted = true;
    if (this.context) {
      const context = this.context;
      await context.resume();
      if (!this.wanted && context.state !== "closed") await context.suspend();
      return;
    }
    const context = new AudioContext();
    this.context = context;
    const master = context.createGain();
    master.gain.value = 0.035;
    master.connect(context.destination);
    // A quiet, original synthesized room tone. Nothing plays until requested.
    const buffer = context.createBuffer(
      1,
      context.sampleRate * 3,
      context.sampleRate,
    );
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + (Math.random() * 2 - 1) * 0.025) / 1.025;
      data[i] = last * 2;
    }
    const noise = context.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 600;
    noise.connect(filter);
    filter.connect(master);
    noise.start();
    this.voices.push(noise);
    for (const frequency of [130.81, 196, 261.63]) {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      const gain = context.createGain();
      gain.gain.value = 0.07;
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start();
      this.voices.push(oscillator);
    }
    await context.resume();
    if (!this.wanted && context.state !== "closed") await context.suspend();
  }
  async stop() {
    this.wanted = false;
    const context = this.context;
    if (!context || context.state === "closed") return;
    await context.suspend();
    if (this.wanted && this.context === context) await context.resume();
  }
  dispose() {
    this.wanted = false;
    this.voices.forEach((voice) => {
      voice.stop();
      voice.disconnect();
    });
    this.voices = [];
    const context = this.context;
    this.context = null;
    if (context && context.state !== "closed")
      void context.close().catch(() => undefined);
  }
}
