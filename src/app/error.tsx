"use client";

import { Button } from "antd";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="hero-lost"><div className="container">
      <h1 className="display">Something went wrong</h1>
      <p className="lead">This page could not load.</p>
      <Button type="primary" size="large" onClick={reset}>Try again</Button>
    </div></div>
  );
}
