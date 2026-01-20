"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import { getCurrentUser, redirectBasedOnRole } from "@/utils/auth";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
      const redirectPath = redirectBasedOnRole(currentUser.role);
      router.push(redirectPath);
    } else {
      router.push("/login");
    }
  }, [router]);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
      }}
    >
      <CircularProgress />
    </Box>
  );
}
