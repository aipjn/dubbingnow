import { notFound } from "next/navigation";
import Calculator from "./calculator";
export const metadata = {
  title: "内部定价计算器",
  robots: { index: false, follow: false },
};
export default function Costs() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Calculator />;
}
