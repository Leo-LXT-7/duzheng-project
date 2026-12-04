import { useEffect } from "react";

export default function PageTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = `${title}｜读政`;
    return () => {
      document.title = "读政｜读懂政策，洞察变化";
    };
  }, [title]);
  return null;
}
