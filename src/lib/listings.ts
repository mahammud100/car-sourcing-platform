import { allListings, listingById } from "./catalog";
import type { Listing, WorkspaceState } from "./types";

export function workspaceListings(workspace: WorkspaceState | null): Listing[] {
  return allListings(workspace?.importedListings ?? []);
}

export function workspaceListing(workspace: WorkspaceState | null, id: string): Listing | undefined {
  return listingById(id, workspace?.importedListings ?? []);
}
