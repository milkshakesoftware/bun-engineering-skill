/** Message transport. Real sockets and in-memory buses share this contract. */
export interface Network {
  send(to: string, payload: Uint8Array): Promise<void>;
  /** Deliver the next queued message for `inbox`, or undefined if empty. */
  receive(inbox: string): Promise<Uint8Array | undefined>;
}
