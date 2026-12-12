import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, PropsWithChildren } from "react";
import { useSyncExternalStore } from "react";
import { SignInButton, SignUpButton } from "@clerk/tanstack-react-start";
import AppHeader from "./AppHeader";
import { act, cleanup, render, screen } from "@testing-library/react";

const auth = vi.hoisted(() => ({
  state: "signed-out" as "signed-in" | "signed-out" | "loading",
  listeners: new Set<() => void>(),
  subscribe: (listener: () => void) => {
    auth.listeners.add(listener);
    return () => {
      auth.listeners.delete(listener);
    };
  },
}));

const matchRoute = vi.hoisted(() => vi.fn());

function setAuthState(state: typeof auth.state) {
  act(() => {
    auth.state = state;
    auth.listeners.forEach((listener) => listener());
  });
}

type AuthButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  forceRedirectUrl?: string;
};

// Replace the modules entirely: neither Clerk nor the router needs a provider
// or can initialize its real auth/navigation behavior in these unit tests.
vi.mock("@clerk/tanstack-react-start", () => ({
  Show: ({ when, children }: PropsWithChildren<{ when: "signed-in" | "signed-out" }>) => {
    const state = useSyncExternalStore(auth.subscribe, () => auth.state);
    return state === when ? children : null;
  },
  SignInButton: vi.fn(({ children, forceRedirectUrl, ...props }: AuthButtonProps) => {
    void forceRedirectUrl;
    return (
      <button type="button" {...props}>
        {children ?? "Sign in"}
      </button>
    );
  }),
  SignUpButton: vi.fn(({ children, forceRedirectUrl, ...props }: AuthButtonProps) => {
    void forceRedirectUrl;
    return (
      <button type="button" {...props}>
        {children ?? "Sign up"}
      </button>
    );
  }),
  UserButton: vi.fn(() => <button type="button" aria-label="User menu" />),
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a {...props} href={to} onClick={(event) => event.preventDefault()}>
      {children}
    </a>
  ),
  useMatchRoute: () => matchRoute,
}));

describe("AppHeader", () => {
  beforeEach(() => {
    setAuthState("signed-out");
    vi.clearAllMocks();
    matchRoute.mockReturnValue(true);
  });

  afterEach(cleanup);

  it("links the brand to the landing page", () => {
    render(<AppHeader />);

    expect(screen.getByRole("link", { name: "PRAXIS" }).getAttribute("href")).toBe("/");
  });

  it("renders sign-in and sign-up buttons when signed out", () => {
    render(<AppHeader />);

    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign up" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /dashboard/i })).toBeNull();
    expect(screen.queryByRole("button", { name: "User menu" })).toBeNull();

    for (const button of [SignInButton, SignUpButton]) {
      expect(vi.mocked(button).mock.calls[0]?.[0]).toEqual(
        expect.objectContaining({ forceRedirectUrl: "/home" }),
      );
    }
  });

  it("renders the dashboard link and user menu when signed in on the landing page", () => {
    setAuthState("signed-in");
    render(<AppHeader />);

    expect(screen.getByRole("link", { name: /dashboard/i }).getAttribute("href")).toBe("/home");
    expect(screen.getByRole("button", { name: "User menu" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Sign up" })).toBeNull();
  });

  it("hides the dashboard link on other routes while keeping the user menu", () => {
    matchRoute.mockReturnValue(false);
    setAuthState("signed-in");
    render(<AppHeader />);

    expect(matchRoute).toHaveBeenCalledWith({ to: "/" });
    expect(screen.queryByRole("link", { name: /dashboard/i })).toBeNull();
    expect(screen.getByRole("button", { name: "User menu" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Toggle theme" })).toBeTruthy();
  });

  it("keeps the brand visible while authentication is loading", () => {
    setAuthState("loading");
    render(<AppHeader />);

    expect(screen.getByRole("link", { name: "PRAXIS" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /dashboard/i })).toBeNull();
    expect(screen.getByRole("button", { name: "Toggle theme" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Sign up" })).toBeNull();
    expect(screen.queryByRole("button", { name: "User menu" })).toBeNull();
  });

  it("updates the controls when authentication changes", () => {
    render(<AppHeader />);

    setAuthState("signed-in");

    expect(screen.getByRole("button", { name: "User menu" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();

    setAuthState("signed-out");

    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "User menu" })).toBeNull();
  });

  it("preserves the header controls when its parent rerenders", () => {
    const { rerender } = render(<AppHeader />);
    const brand = screen.getByRole("link", { name: "PRAXIS" });

    // Exercise updates of AppHeader itself, including React Compiler's JSX cache.
    rerender(<AppHeader />);

    expect(screen.getByRole("link", { name: "PRAXIS" })).toBe(brand);
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign up" })).toBeTruthy();

    setAuthState("signed-in");
    rerender(<AppHeader />);

    expect(screen.getByRole("link", { name: "PRAXIS" })).toBe(brand);
    expect(screen.getByRole("link", { name: /dashboard/i }).getAttribute("href")).toBe("/home");
    expect(screen.getByRole("button", { name: "User menu" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Sign up" })).toBeNull();
  });
});
