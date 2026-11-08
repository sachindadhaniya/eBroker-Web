"use client";
import { useEffect } from "react";
import { useRouter } from "next/router";

export default function BuilderIndex() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/builder/dashboard");
  }, [router]);

  return null;
}

