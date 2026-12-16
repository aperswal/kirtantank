import { afterEach, describe, expect, it, vi } from "vitest";
import { RoomAudio } from "./audio";

const sources: {
  stop: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
}[] = [];
const contexts: FakeContext[] = [];
let holdResume = false;

class FakeContext {
  state: AudioContextState = "suspended";
  sampleRate = 8;
  destination = {};
  releaseResume: (() => void) | undefined;
  close = vi.fn(async () => {
    this.state = "closed";
  });
  suspend = vi.fn(async () => {
    this.state = "suspended";
  });
  resume = vi.fn(() => {
    if (!holdResume) {
      this.state = "running";
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      this.releaseResume = () => {
        this.state = "running";
        resolve();
      };
    });
  });
  constructor() {
    contexts.push(this);
  }
  createGain() {
    return { gain: { value: 0 }, connect: vi.fn() };
  }
  createBuffer() {
    return { getChannelData: () => new Float32Array(24) };
  }
  createBiquadFilter() {
    return { type: "", frequency: { value: 0 }, connect: vi.fn() };
  }
  createBufferSource() {
    return this.source();
  }
  createOscillator() {
    return { ...this.source(), frequency: { value: 0 }, type: "" };
  }
  source() {
    const source = {
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      buffer: null,
      loop: false,
    };
    sources.push(source);
    return source;
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  sources.length = 0;
  contexts.length = 0;
  holdResume = false;
});

describe("room audio lifecycle", () => {
  it("starts only on request and reuses its context after muting", async () => {
    vi.stubGlobal("AudioContext", FakeContext);
    const audio = new RoomAudio();
    expect(contexts).toHaveLength(0);
    await audio.start();
    expect(contexts).toHaveLength(1);
    expect(contexts[0]?.state).toBe("running");
    await audio.stop();
    expect(contexts[0]?.state).toBe("suspended");
    await audio.start();
    expect(contexts).toHaveLength(1);
    expect(sources).toHaveLength(4);
    expect(contexts[0]?.state).toBe("running");
    audio.dispose();
  });

  it("stays muted if the tab hides while initial audio resume is pending", async () => {
    vi.stubGlobal("AudioContext", FakeContext);
    holdResume = true;
    const audio = new RoomAudio();
    const starting = audio.start();
    await audio.stop();
    contexts[0]?.releaseResume?.();
    await starting;
    expect(contexts[0]?.state).toBe("suspended");
    audio.dispose();
  });

  it("closes audio and releases every source once, even after repeated cleanup", async () => {
    vi.stubGlobal("AudioContext", FakeContext);
    const audio = new RoomAudio();
    await audio.start();
    audio.dispose();
    audio.dispose();
    expect(contexts[0]?.close).toHaveBeenCalledTimes(1);
    expect(contexts[0]?.state).toBe("closed");
    for (const source of sources) {
      expect(source.stop).toHaveBeenCalledTimes(1);
      expect(source.disconnect).toHaveBeenCalledTimes(1);
    }
  });
});
