import type { Metadata } from "next";

import "./globals.css";
import Provider from "@/Provider";
import StoreProvider from "@/redux/StoreProvider"
import InitUser from "@/InitUser"

export const metadata: Metadata = {
  title: "SnapCart | 10 minutes grocery Delivery App",
  description: "10 minutes grocery Delivery App",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
    < body className = " w-full min-h-[200vh] bg-linear-to-b from-green-50 to-white">
        <Provider>
          <StoreProvider>
            <InitUser/>
             {children}
          </StoreProvider>
    </Provider>
    
    </body>
    </html>
  );
}
