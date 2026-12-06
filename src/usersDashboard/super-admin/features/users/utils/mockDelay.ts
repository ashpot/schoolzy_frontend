// Used by the user actions that are still mocked (no endpoints documented).
export const mockDelay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));