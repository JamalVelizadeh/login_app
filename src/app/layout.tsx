"use client";

import "@ant-design/v5-patch-for-react-19";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "antd/dist/reset.css";
import { ReactNode } from "react";
import { MSWProvider } from "../components/msw-provider";
import "./globals.css";

const quryClient = new QueryClient();
interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <QueryClientProvider client={quryClient}>
          <MSWProvider>{children}</MSWProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
