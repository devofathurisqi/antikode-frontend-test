import Image from "next/image";
import type { ReactNode } from "react";
import { BAKERY } from "./shared";

export function AccountFrame({ children }: { children: ReactNode }) {
  return (
    <div className="account-frame page-gutter">
      <div className="account-frame__photo" aria-hidden="true">
        <Image src={BAKERY + "/celebration.webp"} alt="" fill loading="eager" sizes="(max-width: 767px) 100vw, 46vw" />
      </div>
      <div className="auth-page">{children}</div>
    </div>
  );
}
