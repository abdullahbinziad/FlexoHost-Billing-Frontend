"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatusCard } from "@/components/shared/StatusCard";
import { API_CONFIG, API_ENDPOINTS } from "@/config/api";

type Status = "checking" | "verified" | "invalid" | "error";

function VerifyEmail() {
  const token = useSearchParams().get("token");
  const [status, setStatus] = useState<Status>(token ? "checking" : "invalid");
  const requested = useRef(false);

  useEffect(() => {
    // The token works once, so a repeated effect must not send it again.
    if (!token || requested.current) return;
    requested.current = true;
    fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.AUTH.VERIFY_EMAIL(token)}`)
      .then((res) => setStatus(res.ok ? "verified" : res.status < 500 && res.status !== 429 ? "invalid" : "error"))
      .catch(() => setStatus("error"));
  }, [token]);

  if (status === "checking") {
    return (
      <StatusCard title="Verifying your email">
        <p>This takes a moment.</p>
      </StatusCard>
    );
  }
  if (status === "verified") {
    return (
      <StatusCard title="Email verified" action={{ label: "Go to my account", href: "/" }}>
        <p>Your email address is confirmed.</p>
      </StatusCard>
    );
  }
  if (status === "error") {
    return (
      <StatusCard title="Could not verify your email">
        <p>The server did not respond. Reload this page to try again.</p>
      </StatusCard>
    );
  }
  return (
    <StatusCard title="Link not valid" action={{ label: "Go to login", href: "/login" }}>
      <p>This verification link has expired or was already used.</p>
    </StatusCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmail />
    </Suspense>
  );
}
