export interface Network {
  send(to: string, payload: Uint8Array): Promise<void>;
  receive(inbox: string): Promise<Uint8Array | undefined>;
}

export interface Random {
  next(): number;
}

export type FaultPolicy = {
  dropRate: number;
  duplicateRate: number;
  crashAfterPartialWrite: boolean;
};

export class FaultNetwork implements Network {
  constructor(
    private readonly inner: Network,
    private readonly random: Random,
    private readonly policy: FaultPolicy,
  ) {}

  async send(to: string, payload: Uint8Array): Promise<void> {
    if (this.random.next() < this.policy.dropRate) return;
    if (this.policy.crashAfterPartialWrite) {
      await this.inner.send(to, payload.slice(0, Math.max(1, payload.length >> 1)));
      throw new Error("injected crash after partial write");
    }
    await this.inner.send(to, payload);
    if (this.random.next() < this.policy.duplicateRate) {
      await this.inner.send(to, payload);
    }
  }

  receive(inbox: string): Promise<Uint8Array | undefined> {
    return this.inner.receive(inbox);
  }
}
