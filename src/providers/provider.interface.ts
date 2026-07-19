import { Business, LeadSearchOptions } from "../types";

export interface LeadProvider {
  /**
   * The name of the provider.
   */
  readonly name: string;

  /**
   * Searches for leads and yields them asynchronously.
   *
   * @param options Search criteria.
   * @returns An async generator yielding Business objects.
   */
  search(options: LeadSearchOptions): AsyncGenerator<Business, void, unknown>;
}
