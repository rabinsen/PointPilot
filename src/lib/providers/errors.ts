export class SearchProviderError extends Error {
  constructor(
    readonly provider: string,
    message: string,
    readonly status = 502,
  ) {
    super(message);
    this.name = "SearchProviderError";
  }
}
