// Đổi micro từ tần số của máy về 16 kHz PCM 16 bit, mỗi gói 40 ms.
registerProcessor("mic", class extends AudioWorkletProcessor {
  constructor(){ super(); this.b = new Int16Array(640); this.n = 0; this.m = 0; this.r = sampleRate / 16000; this.tong = 0; this.dem = 0; this.pha = 0; }
  process(vao){
    const c = vao[0][0];
    if (c) for (let k = 0; k < c.length; k++) {
      this.tong += c[k]; this.dem++; this.pha++;
      if (this.pha < this.r) continue;
      this.pha -= this.r;
      const v = Math.max(-1, Math.min(1, this.tong / this.dem)); this.tong = 0; this.dem = 0;
      this.m = Math.max(this.m, Math.abs(v)); this.b[this.n++] = v < 0 ? v * 32768 : v * 32767;
      if (this.n === 640) { const o = this.b.slice().buffer; this.port.postMessage({ o, m: this.m }, [o]); this.n = 0; this.m = 0; }
    }
    return true;
  }
});
