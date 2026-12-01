// Mikrofon örneklerini 100 ms'lik 16 bit PCM parçalarına çevirir (AudioContext 16 kHz).
class PcmCapture extends AudioWorkletProcessor {
  buffer = new Int16Array(1600);
  length = 0;

  process(inputs) {
    for (const sample of inputs[0][0] ?? []) {
      this.buffer[this.length++] = Math.max(-1, Math.min(1, sample)) * 0x7fff;
      if (this.length === this.buffer.length) {
        this.port.postMessage(this.buffer.buffer.slice(0));
        this.length = 0;
      }
    }
    return true;
  }
}

registerProcessor('pcm-capture', PcmCapture);
