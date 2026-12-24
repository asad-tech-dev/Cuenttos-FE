"use client";

import { Component, ReactNode } from "react";

interface WalkthroughBoundaryProps {
  children: ReactNode;
}

interface WalkthroughBoundaryState {
  failed: boolean;
}

/** A tour failure must never take the page down with it. */
export default class WalkthroughBoundary extends Component<
  WalkthroughBoundaryProps,
  WalkthroughBoundaryState
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Walkthrough failed", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
